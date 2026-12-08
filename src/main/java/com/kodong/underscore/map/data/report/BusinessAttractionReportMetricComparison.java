package com.kodong.underscore.map.data.report;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

/**
 * 한 지표에 대해 "이 동네 값"을 같은 자치구 평균, 서울 평균, 서울 내 순위와 비교한 결과.
 * 소상공인365의 "서울 평균 대비" / "상위 n%" 표현을 만들기 위한 데이터.
 */
@Getter
@Builder
public class BusinessAttractionReportMetricComparison {
    // 이 행정동의 값
    private double value;
    // 같은 자치구 행정동들의 평균
    private double guAverage;
    // 서울 전체 행정동들의 평균
    private double seoulAverage;
    // 서울 내 순위 (1 = 값이 가장 큼)
    private int seoulRank;
    // 순위 계산에 쓰인 서울 행정동 수
    private int seoulTotal;
    // 자치구 내 순위 (1 = 값이 가장 큼)
    private int guRank;
    // 순위 계산에 쓰인 자치구 행정동 수
    private int guTotal;

    public record DistrictValue(Long districtId, String siGunGu, double value) {
    }

    /**
     * @param targetDistrictId 리포트 대상 행정동 id
     * @param siGunGu          리포트 대상 행정동의 자치구
     * @param values           같은 분기의 서울 전체 행정동 값 목록
     * @return 대상 행정동 값이 목록에 없으면 null
     */
    public static BusinessAttractionReportMetricComparison of(Long targetDistrictId, String siGunGu, List<DistrictValue> values) {
        DistrictValue target = values.stream()
                .filter(v -> v.districtId().equals(targetDistrictId))
                .findFirst()
                .orElse(null);

        if (target == null) {
            return null;
        }

        List<DistrictValue> guValues = values.stream()
                .filter(v -> siGunGu != null && siGunGu.equals(v.siGunGu()))
                .toList();

        return BusinessAttractionReportMetricComparison.builder()
                .value(target.value())
                .seoulAverage(average(values))
                .guAverage(average(guValues))
                .seoulRank(rank(target.value(), values))
                .seoulTotal(values.size())
                .guRank(rank(target.value(), guValues))
                .guTotal(guValues.size())
                .build();
    }

    private static double average(List<DistrictValue> values) {
        return values.stream().mapToDouble(DistrictValue::value).average().orElse(0);
    }

    // 자신보다 값이 큰 행정동 수 + 1 (동점은 같은 순위)
    private static int rank(double target, List<DistrictValue> values) {
        return (int) values.stream().filter(v -> v.value() > target).count() + 1;
    }
}
