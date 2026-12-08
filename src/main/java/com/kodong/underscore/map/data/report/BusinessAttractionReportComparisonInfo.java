package com.kodong.underscore.map.data.report;

import lombok.Builder;
import lombok.Getter;

/**
 * 리포트 핵심 지표들의 자치구 / 서울 비교 정보.
 * 해당 업종 데이터가 없는 지표는 null.
 */
@Getter
@Builder
public class BusinessAttractionReportComparisonInfo {
    // 기준 자치구명
    private String siGunGu;

    // 업종 추정 매출액
    private BusinessAttractionReportMetricComparison sellingAmount;
    // 점포당 추정 매출액 (매출액 / 유사 업종 점포 수)
    private BusinessAttractionReportMetricComparison sellingAmountPerStore;
    // 유사 업종 점포 수 (경쟁 강도)
    private BusinessAttractionReportMetricComparison storeCount;
    // 개업률
    private BusinessAttractionReportMetricComparison openingRate;
    // 폐업률
    private BusinessAttractionReportMetricComparison closingRate;
    // 총 유동인구
    private BusinessAttractionReportMetricComparison floatingPopulation;
    // 총 상주인구
    private BusinessAttractionReportMetricComparison residentPopulation;
    // 총 지출액
    private BusinessAttractionReportMetricComparison totalExpenditure;
}
