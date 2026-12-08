package com.kodong.underscore.map.repository;

import com.kodong.underscore.map.entity.AdministrativeDistrict;
import com.kodong.underscore.map.entity.ServiceIndustry;
import com.kodong.underscore.map.entity.Store;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StoreRepository extends JpaRepository<Store,Long> {
    Optional<Store> findByStandardYearQuarterCodeAndAdministrativeDistrictAndServiceIndustry(
            String standardYearQuarterCode, AdministrativeDistrict administrativeDistrict, ServiceIndustry serviceIndustry
    );
    List<Store> findAllByServiceIndustryAndStandardYearQuarterCodeOrderBySimilarIndustryStoreCount(ServiceIndustry serviceIndustry, String standardYearQuarterCode);
    Page<Store> findByStandardYearQuarterCode(String standardYearQuarterCode, Pageable pageable);

    // 리포트 비교용: [행정동 id, 자치구, 유사 업종 점포 수, 개업률, 폐업률]
    @Query("""
            SELECT d.id, d.siGunGu, s.similarIndustryStoreCount, s.openingBusinessRate, s.closingBusinessRate
            FROM Store s JOIN s.administrativeDistrict d
            WHERE s.standardYearQuarterCode = :quarterCode AND s.serviceIndustry = :serviceIndustry
            """)
    List<Object[]> findDistrictStoreMetrics(@Param("quarterCode") String quarterCode,
                                            @Param("serviceIndustry") ServiceIndustry serviceIndustry);

}
