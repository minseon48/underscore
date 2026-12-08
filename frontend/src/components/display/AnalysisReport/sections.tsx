"use client"

import { ReactNode } from "react"
import { TypeSearchAnalysisReportResult } from "@/queries/api/map/useSearchAnalysisReport"
import ComparisonBars from "./ComparisonBars"
import DistributionChart from "./DistributionChart"
import { EmptyText, FullWidth, StatList } from "./Section"
import {
    AGE_LABELS,
    DAY_LABELS,
    TIME_ZONE_LABELS,
    TRADE_AREA_DESCRIPTIONS,
    argMax,
    describeDiff,
    formatNumber,
    formatPercent,
    formatWon,
    shareOf,
} from "./insights"

export type ReportSectionConfig = {
    key: string // Nav 식별자
    title: string // 한글 제목
    scoreIndex: number // businessAttractionScores[i]와 매칭
    getLead: (data: TypeSearchAnalysisReportResult) => string | undefined
    render: (data: TypeSearchAnalysisReportResult) => ReactNode
}

const people = (v: number) => `${formatNumber(v)}명`
const won = (v: number) => formatWon(v)


export const REPORT_SECTIONS: ReportSectionConfig[] = [
    {
        key: "selling",
        title: "매출 분석",
        scoreIndex: 5,
        getLead: (data) => {
            const c = data.comparisonInfo?.sellingAmountPerStore
            if (!c) return undefined
            return `점포 한 곳당 추정 매출은 ${formatWon(c.value)}으로 ${describeDiff(c).text}.`
        },
        render: (data) => {
            const info = data.sellingInfo
            if (!info) return <EmptyText>이 지역의 해당 업종 매출 데이터가 없습니다.</EmptyText>
            const comparison = data.comparisonInfo
            const genders = [info.maleSellingAmount, info.femaleSellingAmount]
            return (
                <>
                    <ComparisonBars
                        title="점포당 추정 매출"
                        comparison={comparison?.sellingAmountPerStore}
                        siGunGu={comparison?.siGunGu}
                        format={won}
                    />
                    <ComparisonBars
                        title="업종 전체 추정 매출"
                        comparison={comparison?.sellingAmount}
                        siGunGu={comparison?.siGunGu}
                        format={won}
                    />
                    <DistributionChart title="요일별 매출" labels={DAY_LABELS} values={info.dayOfWeekSellingAmounts} format={won} />
                    <DistributionChart title="시간대별 매출" labels={TIME_ZONE_LABELS} values={info.timeZoneSellingAmounts} format={won} />
                    <DistributionChart title="연령대별 매출" labels={AGE_LABELS} values={info.ageGradeSellingAmounts} format={won} />
                    <StatList>
                        <dt>남성 매출 비중</dt>
                        <dd>{formatPercent(shareOf(genders, 0), 0)}</dd>
                        <dt>여성 매출 비중</dt>
                        <dd>{formatPercent(shareOf(genders, 1), 0)}</dd>
                        <dt>주중 / 주말 매출</dt>
                        <dd>
                            {formatPercent(shareOf([info.midweekSellingAmount, info.weekendSellingAmount], 0), 0)} /{" "}
                            {formatPercent(shareOf([info.midweekSellingAmount, info.weekendSellingAmount], 1), 0)}
                        </dd>
                        <dt>결제 1건당 평균 금액</dt>
                        <dd>
                            {info.thisMonthSellingCount > 0
                                ? formatWon(Number(info.thisMonthSellingAmount) / info.thisMonthSellingCount)
                                : "-"}
                        </dd>
                    </StatList>
                </>
            )
        },
    },
    {
        key: "stores",
        title: "점포 · 경쟁",
        scoreIndex: 1,
        getLead: (data) => {
            const c = data.comparisonInfo
            if (!c?.storeCount || !c.closingRate) return undefined
            return `같은 업종 점포 ${formatNumber(c.storeCount.value)}개, 폐업률은 ${describeDiff(c.closingRate, false).text}.`
        },
        render: (data) => {
            const info = data.storeInfo
            if (!info) return <EmptyText>이 지역의 해당 업종 점포 데이터가 없습니다.</EmptyText>
            const comparison = data.comparisonInfo
            const percent = (v: number) => formatPercent(v)
            return (
                <>
                    <ComparisonBars
                        title="같은 업종 점포 수"
                        comparison={comparison?.storeCount}
                        siGunGu={comparison?.siGunGu}
                        format={(v) => `${formatNumber(v)}개`}
                        rankLabel="neutral"
                    />
                    <ComparisonBars
                        title="폐업률"
                        comparison={comparison?.closingRate}
                        siGunGu={comparison?.siGunGu}
                        format={percent}
                        rankLabel="neutral"
                    />
                    <ComparisonBars
                        title="개업률"
                        comparison={comparison?.openingRate}
                        siGunGu={comparison?.siGunGu}
                        format={percent}
                        rankLabel="neutral"
                    />
                    <StatList>
                        <dt>이번 분기 개업 / 폐업</dt>
                        <dd>
                            {formatNumber(info.openingBusinessStoreCount)}곳 / {formatNumber(info.closingBusinessStoreCount)}곳
                        </dd>
                        <dt>프랜차이즈 점포</dt>
                        <dd>
                            {formatNumber(info.franchiseStoreCount)}곳
                            <small>
                                ({formatPercent(info.similarIndustryStoreCount > 0 ? (info.franchiseStoreCount / info.similarIndustryStoreCount) * 100 : 0, 0)})
                            </small>
                        </dd>
                        <dt>평균 영업 기간 (운영 중)</dt>
                        <dd>
                            {formatNumber(data.indexQuarterlyQuotientInfo.operatingBusinessMonthAverage)}개월
                            <small>서울 {formatNumber(data.indexQuarterlyQuotientInfo.seoulOperatingBusinessMonthAverage)}개월</small>
                        </dd>
                        <dt>평균 영업 기간 (폐업)</dt>
                        <dd>
                            {formatNumber(data.indexQuarterlyQuotientInfo.closedBusinessMonthAverage)}개월
                            <small>서울 {formatNumber(data.indexQuarterlyQuotientInfo.seoulClosedBusinessMonthAverage)}개월</small>
                        </dd>
                    </StatList>
                </>
            )
        },
    },
    {
        key: "index",
        title: "상권 변화",
        scoreIndex: 4,
        getLead: (data) => {
            const area = TRADE_AREA_DESCRIPTIONS[data.indexQuarterlyQuotientInfo.tradeAreaChangeIndex]
            return area ? `${area.summary} 상권이에요. ${area.detail}` : undefined
        },
        render: (data) => {
            const current = data.indexQuarterlyQuotientInfo.tradeAreaChangeIndex
            return (
                <FullWidth>
                    <StatList as="div" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
                        {Object.entries(TRADE_AREA_DESCRIPTIONS).map(([code, area]) => (
                            <div
                                key={code}
                                style={{
                                    padding: 12,
                                    borderRadius: 6,
                                    border: code === current ? "2px solid rgb(var(--color-primary600))" : "1px solid rgb(var(--color-neutral400))",
                                    background: code === current ? "rgb(var(--color-primary100))" : "transparent",
                                }}
                            >
                                <strong style={{ display: "block", fontWeight: 500 }}>
                                    {area.summary}
                                    {code === current && " · 이 동네"}
                                </strong>
                                <span style={{ fontSize: 12, color: "rgb(var(--color-neutral800))" }}>{area.detail}</span>
                            </div>
                        ))}
                    </StatList>
                </FullWidth>
            )
        },
    },
    {
        key: "floating",
        title: "유동인구",
        scoreIndex: 0,
        getLead: (data) => {
            const c = data.comparisonInfo?.floatingPopulation
            const info = data.floatingPopulationInfo
            const peak = argMax(info.timeZoneFloatingPopulationCounts ?? [])
            const text = c ? `하루 유동인구는 ${describeDiff(c).text}. ` : ""
            return `${text}${TIME_ZONE_LABELS[peak]}에 사람이 가장 많아요.`
        },
        render: (data) => {
            const info = data.floatingPopulationInfo
            const comparison = data.comparisonInfo
            return (
                <>
                    <ComparisonBars
                        title="총 유동인구"
                        comparison={comparison?.floatingPopulation}
                        siGunGu={comparison?.siGunGu}
                        format={people}
                    />
                    <DistributionChart
                        title="시간대별 유동인구"
                        labels={TIME_ZONE_LABELS}
                        values={info.timeZoneFloatingPopulationCounts ?? []}
                        format={people}
                    />
                    <DistributionChart
                        title="요일별 유동인구"
                        labels={DAY_LABELS}
                        values={[
                            info.mondayFloatingPopulationCount,
                            info.tuesdayFloatingPopulationCount,
                            info.wednesdayFloatingPopulationCount,
                            info.thursdayFloatingPopulationCount,
                            info.fridayFloatingPopulationCount,
                            info.saturdayFloatingPopulationCount,
                            info.sundayFloatingPopulationCount,
                        ]}
                        format={people}
                    />
                    <DistributionChart
                        title="연령대별 유동인구"
                        labels={AGE_LABELS}
                        values={[
                            info.ageGrade10FloatingPopulationCount,
                            info.ageGrade20FloatingPopulationCount,
                            info.ageGrade30FloatingPopulationCount,
                            info.ageGrade40FloatingPopulationCount,
                            info.ageGrade50FloatingPopulationCount,
                            info.ageGrade60AndAboveFloatingPopulationCount,
                        ]}
                        format={people}
                    />
                </>
            )
        },
    },
    {
        key: "resident",
        title: "상주인구",
        scoreIndex: 3,
        getLead: (data) => {
            const c = data.comparisonInfo?.residentPopulation
            return c ? `거주 인구는 ${formatNumber(c.value)}명으로 ${describeDiff(c).text}.` : undefined
        },
        render: (data) => {
            const info = data.reportResidentPopulationInfo
            const comparison = data.comparisonInfo
            return (
                <>
                    <ComparisonBars
                        title="총 상주인구"
                        comparison={comparison?.residentPopulation}
                        siGunGu={comparison?.siGunGu}
                        format={people}
                    />
                    <DistributionChart
                        title="연령대별 상주인구"
                        labels={AGE_LABELS}
                        values={[
                            info.maleAge10ResidentPopulationCount + info.femaleAge10ResidentPopulationCount,
                            info.maleAge20ResidentPopulationCount + info.femaleAge20ResidentPopulationCount,
                            info.maleAge30ResidentPopulationCount + info.femaleAge30ResidentPopulationCount,
                            info.maleAge40ResidentPopulationCount + info.femaleAge40ResidentPopulationCount,
                            info.maleAge50ResidentPopulationCount + info.femaleAge50ResidentPopulationCount,
                            info.maleAge60AndAboveResidentPopulationCount + info.femaleAge60AndAboveResidentPopulationCount,
                        ]}
                        format={people}
                    />
                </>
            )
        },
    },
    {
        key: "income",
        title: "소비",
        scoreIndex: 2,
        getLead: (data) => {
            const c = data.comparisonInfo?.totalExpenditure
            return c ? `주민 총 지출액은 ${describeDiff(c).text}.` : undefined
        },
        render: (data) => {
            const info = data.incomeConsumptionInfo
            const comparison = data.comparisonInfo
            const categories: [string, number][] = [
                ["음식", info.foodExpenditureAmount],
                ["식료품", info.groceriesExpenditureAmount],
                ["의류·신발", info.clothesFootwearExpenditureAmount],
                ["생활용품", info.leisureSpecialExpenditureAmount],
                ["의료비", info.medicalCarePharmacyExpenditureAmount],
                ["교통", info.transportExpenditureAmount],
                ["교육", info.educationExpenditureAmount],
                ["유흥", info.pleasureExpenditureAmount],
                ["여가·문화", info.leisureCultureExpenditureAmount],
                ["기타", info.etcExpenditureAmount],
            ]
            return (
                <>
                    <ComparisonBars
                        title="총 지출액"
                        comparison={comparison?.totalExpenditure}
                        siGunGu={comparison?.siGunGu}
                        format={won}
                    />
                    <StatList>
                        <dt>소득 구간</dt>
                        <dd>{info.incomeSectionCode ? `${info.incomeSectionCode}구간` : "-"}</dd>
                        <dt>음식 지출 비중</dt>
                        <dd>
                            {formatPercent(
                                shareOf(
                                    categories.map(([, v]) => v),
                                    0,
                                ),
                                0,
                            )}
                        </dd>
                    </StatList>
                    <FullWidth>
                        <DistributionChart
                            title="항목별 지출"
                            labels={categories.map(([label]) => label)}
                            values={categories.map(([, v]) => v)}
                            format={won}
                        />
                    </FullWidth>
                </>
            )
        },
    },
]
