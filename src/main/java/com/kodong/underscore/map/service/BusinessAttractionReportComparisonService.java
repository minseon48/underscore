package com.kodong.underscore.map.service;

import com.kodong.underscore.map.data.report.BusinessAttractionReportComparisonInfo;
import com.kodong.underscore.map.data.report.BusinessAttractionReportMetricComparison;
import com.kodong.underscore.map.data.report.BusinessAttractionReportMetricComparison.DistrictValue;
import com.kodong.underscore.map.entity.AdministrativeDistrict;
import com.kodong.underscore.map.entity.ServiceIndustry;
import com.kodong.underscore.map.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 리포트 대상 행정동의 핵심 지표를 같은 분기의 자치구 / 서울 행정동들과 비교한다.
 * 지표마다 JOIN 쿼리 한 번으로 (행정동 id, 자치구, 값)만 가져와 메모리에서 평균과 순위를 계산한다.
 */
@RequiredArgsConstructor
@Service
public class BusinessAttractionReportComparisonService {

    private final SellingRepository sellingRepository;
    private final StoreRepository storeRepository;
    private final FloatingPopulationRepository floatingPopulationRepository;
    private final ResidentPopulationRepository residentPopulationRepository;
    private final IncomeConsumptionRepository incomeConsumptionRepository;

    public BusinessAttractionReportComparisonInfo compare(String quarterCode,
                                                          AdministrativeDistrict district,
                                                          ServiceIndustry serviceIndustry) {
        Long districtId = district.getId();
        String siGunGu = district.getSiGunGu();

        List<Object[]> sellingRows = sellingRepository.findDistrictSellingAmounts(quarterCode, serviceIndustry);
        List<Object[]> storeRows = storeRepository.findDistrictStoreMetrics(quarterCode, serviceIndustry);

        List<DistrictValue> sellingAmounts = toValues(sellingRows, 2);
        List<DistrictValue> storeCounts = toValues(storeRows, 2);

        return BusinessAttractionReportComparisonInfo.builder()
                .siGunGu(siGunGu)
                .sellingAmount(compare(districtId, siGunGu, sellingAmounts))
                .sellingAmountPerStore(compare(districtId, siGunGu, perStore(sellingAmounts, storeCounts)))
                .storeCount(compare(districtId, siGunGu, storeCounts))
                .openingRate(compare(districtId, siGunGu, toValues(storeRows, 3)))
                .closingRate(compare(districtId, siGunGu, toValues(storeRows, 4)))
                .floatingPopulation(compare(districtId, siGunGu,
                        toValues(floatingPopulationRepository.findDistrictTotals(quarterCode), 2)))
                .residentPopulation(compare(districtId, siGunGu,
                        toValues(residentPopulationRepository.findDistrictTotals(quarterCode), 2)))
                .totalExpenditure(compare(districtId, siGunGu,
                        toValues(incomeConsumptionRepository.findDistrictTotals(quarterCode), 2)))
                .build();
    }

    private BusinessAttractionReportMetricComparison compare(Long districtId, String siGunGu, List<DistrictValue> values) {
        return BusinessAttractionReportMetricComparison.of(districtId, siGunGu, values);
    }

    // [id, 자치구, ...값들] 행에서 valueIndex 번째 값을 꺼냄 값이 null인 행은 제외.

    private List<DistrictValue> toValues(List<Object[]> rows, int valueIndex) {
        return rows.stream()
                .filter(row -> row[valueIndex] != null)
                .map(row -> new DistrictValue(
                        ((Number) row[0]).longValue(),
                        (String) row[1],
                        ((Number) row[valueIndex]).doubleValue()))
                .toList();
    }

    // 점포당 매출 = 매출액 / 유사 업종 점포 수 (점포 수가 0인 행정동은 제외)
    private List<DistrictValue> perStore(List<DistrictValue> sellingAmounts, List<DistrictValue> storeCounts) {
        Map<Long, Double> storeCountById = new HashMap<>();
        storeCounts.forEach(v -> storeCountById.put(v.districtId(), v.value()));

        return sellingAmounts.stream()
                .filter(v -> storeCountById.getOrDefault(v.districtId(), 0.0) > 0)
                .map(v -> new DistrictValue(v.districtId(), v.siGunGu(),
                        v.value() / storeCountById.get(v.districtId())))
                .toList();
    }
}
