package com.kodong.underscore.map.batch;

import com.kodong.underscore.map.data.BusinessAttractionScoringContext;
import com.kodong.underscore.map.dto.StoreDTO;
import com.kodong.underscore.map.entity.*;
import com.kodong.underscore.map.repository.AdministrativeDistrictRepository;
import com.kodong.underscore.map.repository.BusinessAttractionRepository;
import com.kodong.underscore.map.repository.SellingRepository;
import com.kodong.underscore.map.repository.ServiceIndustryRepository;
import com.kodong.underscore.map.repository.StoreRepository;
import com.kodong.underscore.map.util.AdministrativeCodeNormalizer;
import com.kodong.underscore.map.util.ServiceName;
import jakarta.persistence.EntityManagerFactory;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.Step;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.item.ItemProcessor;
import org.springframework.batch.item.ItemReader;
import org.springframework.batch.item.ItemWriter;
import org.springframework.batch.item.data.RepositoryItemReader;
import org.springframework.batch.item.database.JpaItemWriter;
import org.springframework.batch.item.file.FlatFileItemReader;
import org.springframework.batch.item.file.mapping.BeanWrapperFieldSetMapper;
import org.springframework.batch.item.file.mapping.DefaultLineMapper;
import org.springframework.batch.item.file.transform.DelimitedLineTokenizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.domain.Sort;
import org.springframework.transaction.PlatformTransactionManager;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Slf4j
@Configuration
public class StoreBatchConfig {
    @Bean
    public Step storeStep(JobRepository jobRepository,
                          PlatformTransactionManager transactionManager,
                          ItemReader<StoreDTO> storeReader,
                          ItemProcessor<StoreDTO, Store> storeProcessor,
                          ItemWriter<Store> storeItemWriter) {
        return new StepBuilder("storeStep", jobRepository)
                .<StoreDTO, Store>chunk(10, transactionManager)
                .reader(storeReader)
                .processor(storeProcessor)
                .writer(storeItemWriter)
                .build();
    }

    @Bean
    public FlatFileItemReader<StoreDTO> storeReader() {
        FlatFileItemReader<StoreDTO> reader = new FlatFileItemReader<>();
        reader.setResource(new ClassPathResource(ServiceName.Store.getCsvFileName()));
        reader.setLinesToSkip(1);

        DelimitedLineTokenizer tokenizer = new DelimitedLineTokenizer();
        tokenizer.setDelimiter(",");
        tokenizer.setNames(ServiceName.Store.getDataNames());

        BeanWrapperFieldSetMapper<StoreDTO> fieldSetMapper = new BeanWrapperFieldSetMapper<>();
        fieldSetMapper.setTargetType(StoreDTO.class);

        DefaultLineMapper<StoreDTO> lineMapper = new DefaultLineMapper<>();
        lineMapper.setLineTokenizer(tokenizer);
        lineMapper.setFieldSetMapper(fieldSetMapper);

        reader.setLineMapper(lineMapper);
        return reader;
    }

    @Bean
    public ItemProcessor<StoreDTO, Store> storeProcessor(AdministrativeDistrictRepository administrativeDistrictRepository,
                                                         ServiceIndustryRepository serviceIndustryRepository, StoreRepository storeRepository) {
        return storeDTO -> {

            String code = AdministrativeCodeNormalizer.toAdministrativeOrganizationCode(storeDTO.getAdstrdCode());

            AdministrativeDistrict dong = administrativeDistrictRepository
                    .findByAdministrativeCode(code)
                    .orElse(null);

            ServiceIndustry industry = serviceIndustryRepository
                    .findByServiceIndustryCode(storeDTO.getServiceIndustryCode())
                    .orElse(null);

            //행정동이 null일 경우 확인용 로그
            if(dong == null){
                log.info("AdministrativeCode : {}    AdministrativeName : {}",storeDTO.getAdstrdCode(),storeDTO.getAdstrdCodeName());
            }

            Optional<Store> existing = storeRepository.findByStandardYearQuarterCodeAndAdministrativeDistrictAndServiceIndustry(
                    storeDTO.getStandardYearQuarterCode(),
                    dong, industry
            );

            return existing.orElseGet(()->storeDTO.convertToStore(dong,industry, storeDTO));
        };
    }

    @Bean
    public JpaItemWriter<Store> storeItemWriter(EntityManagerFactory entityManagerFactory) {
        JpaItemWriter<Store> writer = new JpaItemWriter<>();
        writer.setEntityManagerFactory(entityManagerFactory);
        return writer;
    }


    @Bean
    public RepositoryItemReader<Store> storeItemReader(
                                    StoreRepository repository,
                                    BusinessAttractionScoringContext businessAttractionScoringContext) {

        // RepositoryItemReader 설정
        RepositoryItemReader<Store> reader = new RepositoryItemReader<>();
        reader.setRepository(repository);
        reader.setMethodName("findByStandardYearQuarterCode");
        reader.setArguments(businessAttractionScoringContext.getStandardYearQuarterCodeAsList());
        reader.setPageSize(100); // 페이지 크기 설정
        reader.setSort(Collections.singletonMap("id", Sort.Direction.ASC)); // 정렬 기준 설정

        return reader;
    }

    /**
     * 점포 점수 = 점포당 매출(업종 매출 ÷ 유사 업종 점포 수) 기준.
     * 같은 업종 점포가 많아도 수요(매출)가 충분하면 높은 점수, 수요 대비 점포가 많으면(포화) 낮은 점수.
     * 임계값은 ScoreApiService.updateStoreThresholds 에서 업종별 25/50/75% 분위로 계산된다.
     */
    @Bean
    public ItemProcessor<Store, BusinessAttraction> storeItemProcessor(
                                                    BusinessAttractionRepository businessAttractionRepository,
                                                    SellingRepository sellingRepository,
                                                    BusinessAttractionScoringContext businessAttractionScoringContext) {
        return store -> {
            // 이 행(store)은 특정 업종 하나의 데이터이므로 그 업종만 점수를 매긴다
            ServiceIndustry industry = store.getServiceIndustry();
            if (industry == null || store.getAdministrativeDistrict() == null) return null;

            List<Long> thresholds = businessAttractionScoringContext.getStoreThresholds()
                    .get(industry.getServiceIndustryCode());
            // 임계값이 없는 업종(매출 데이터 없음)은 건너뜀 — processor가 null을 반환하면 writer로 넘어가지 않는다
            if (thresholds == null) return null;

            String quarter = businessAttractionScoringContext.getStandardYearQuarterCode();
            int storeCount = store.getSimilarIndustryStoreCount();

            // 매출 데이터가 없거나 점포가 0개면 점포당 매출 0 → 최저점
            long sellingPerStore = sellingRepository
                    .findByStandardYearQuarterCodeAndAdministrativeDistrictAndServiceIndustry(
                            quarter, store.getAdministrativeDistrict(), industry)
                    .filter(selling -> storeCount > 0 && selling.getThisMonthSellingAmt() != null)
                    .map(selling -> selling.getThisMonthSellingAmt().longValue() / storeCount)
                    .orElse(0L);

            BusinessAttractionId id = BusinessAttractionId.builder()
                    .administrativeDistrictId(store.getAdministrativeDistrict())
                    .serviceIndustryId(industry)
                    .standardYearQuarterCode(quarter)
                    .build();

            return businessAttractionRepository.findById(id)
                    .map(attraction -> {
                        attraction.updateStoreScore(calculateScore(sellingPerStore, thresholds));
                        return attraction;
                    })
                    .orElse(null);
        };
    }

    static int calculateScore(long sellingPerStore, List<Long> thresholds) {
        if (sellingPerStore <= thresholds.get(0)) {
            return 5;   // 하위 25%: 수요 대비 점포가 많아 포화
        } else if (sellingPerStore <= thresholds.get(1)) {
            return 10;
        } else {
            return 15;  // 상위 50%: 점포당 매출이 높아 아직 여유가 있음
        }
    }

}
