"use client"

import styled from "styled-components"
import { TypeMetricComparison, TypeSearchAnalysisReportResult } from "@/queries/api/map/useSearchAnalysisReport"
import { Tone, buildInsights, describeDiff, formatNumber, formatPercent, formatWon } from "./insights"

type Props = {
    data: TypeSearchAnalysisReportResult
}

type Kpi = {
    label: string
    comparison: TypeMetricComparison | null | undefined
    format: (v: number) => string
    /** null이면 좋고 나쁨을 판단하지 않는 참고 지표 (회색으로 차이만 표시) */
    higherIsBetter: boolean | null
}

const TONE_ICON: Record<Tone, string> = { good: "▲", bad: "▼", neutral: "•" }
const TONE_LABEL: Record<Tone, string> = { good: "긍정", bad: "주의", neutral: "참고" }

const AnalysisReportSummary = ({ data }: Props) => {
    const c = data.comparisonInfo
    const kpis: Kpi[] = [
        { label: "점포당 추정 매출", comparison: c?.sellingAmountPerStore, format: formatWon, higherIsBetter: true },
        // 점포 수 자체는 좋고 나쁨을 판단하지 않음 — 경쟁/포화 판단은 점포당 매출(점포 점수 기준)이 담당
        { label: "같은 업종 점포 수", comparison: c?.storeCount, format: (v) => `${formatNumber(v)}개`, higherIsBetter: null },
        { label: "폐업률", comparison: c?.closingRate, format: (v) => formatPercent(v), higherIsBetter: false },
        { label: "유동인구", comparison: c?.floatingPopulation, format: (v) => `${formatNumber(v)}명`, higherIsBetter: true },
    ]
    const insights = buildInsights(data)

    return (
        <Wrapper id="report-section-summary">
            <Title>한눈에 보기</Title>

            <KpiGrid>
                {kpis.map((kpi) => {
                    if (!kpi.comparison) {
                        return (
                            <KpiCard key={kpi.label}>
                                <KpiLabel>{kpi.label}</KpiLabel>
                                <KpiValue>-</KpiValue>
                                <KpiDiff $tone="neutral">데이터 없음</KpiDiff>
                            </KpiCard>
                        )
                    }
                    const judged = describeDiff(kpi.comparison, kpi.higherIsBetter ?? true)
                    const diff = kpi.higherIsBetter === null ? { ...judged, tone: "neutral" as Tone } : judged
                    return (
                        <KpiCard key={kpi.label}>
                            <KpiLabel>{kpi.label}</KpiLabel>
                            <KpiValue>{kpi.format(kpi.comparison.value)}</KpiValue>
                            <KpiDiff $tone={diff.tone}>
                                <span aria-label={TONE_LABEL[diff.tone]}>{TONE_ICON[diff.tone]}</span> {diff.text}
                            </KpiDiff>
                        </KpiCard>
                    )
                })}
            </KpiGrid>

            {insights.length > 0 && (
                <InsightList>
                    {insights.map((insight) => (
                        <li key={insight.title}>
                            <InsightTag $tone={insight.tone}>
                                <span aria-hidden>{TONE_ICON[insight.tone]}</span> {insight.title}
                            </InsightTag>
                            <p>{insight.text}</p>
                        </li>
                    ))}
                </InsightList>
            )}
            <Note>
                * 서울시 상권분석서비스 추정 데이터 기준이며, 비교 대상은 같은 분기 서울 행정동입니다.
            </Note>
        </Wrapper>
    )
}

const toneColor = (tone: Tone) =>
    tone === "good" ? "rgb(var(--color-green700))" : tone === "bad" ? "rgb(var(--color-red600))" : "rgb(var(--color-neutral800))"

const toneBackground = (tone: Tone) =>
    tone === "good" ? "rgb(var(--color-green100))" : tone === "bad" ? "rgb(var(--color-red100))" : "rgb(var(--color-neutral300))"

const Wrapper = styled.section`
  padding: 20px 0;
`

const Title = styled.h3`
  margin: 0 0 12px;
  font-size: ${(props) => props.theme.typo.size.base};
  line-height: ${(props) => props.theme.typo.leading.base};
  font-weight: 500;
`

const KpiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 8px;
`

const KpiCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px 16px;
  border-radius: 8px;
  background: rgb(var(--color-neutral200));
  border: 1px solid rgb(var(--color-neutral400));
`

const KpiLabel = styled.span`
  font-size: ${(props) => props.theme.typo.size.xs};
  line-height: ${(props) => props.theme.typo.leading.xs};
  color: rgb(var(--color-neutral800));
`

const KpiValue = styled.strong`
  font-size: ${(props) => props.theme.typo.size.lg};
  line-height: ${(props) => props.theme.typo.leading.lg};
  font-weight: 500;
  color: rgb(var(--color-neutral1100));
`

const KpiDiff = styled.span<{ $tone: Tone }>`
  font-size: ${(props) => props.theme.typo.size.xs};
  line-height: ${(props) => props.theme.typo.leading.xs};
  color: ${(props) => toneColor(props.$tone)};
`

const InsightList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;

  li {
    display: grid;
    grid-template-columns: 96px 1fr;
    align-items: start;
    gap: 12px;
  }
  p {
    margin: 0;
    font-size: ${(props) => props.theme.typo.size.sm};
    line-height: ${(props) => props.theme.typo.leading.sm};
    color: rgb(var(--color-neutral1100));
  }
`

const InsightTag = styled.span<{ $tone: Tone }>`
  justify-self: start;
  padding: 1px 8px;
  border-radius: 4px;
  font-size: ${(props) => props.theme.typo.size.xs};
  line-height: ${(props) => props.theme.typo.leading.xs};
  white-space: nowrap;
  color: ${(props) => toneColor(props.$tone)};
  background: ${(props) => toneBackground(props.$tone)};
`

const Note = styled.p`
  margin: 12px 0 0;
  font-size: ${(props) => props.theme.typo.size.xs};
  line-height: ${(props) => props.theme.typo.leading.xs};
  color: rgb(var(--color-neutral700));
`

export default AnalysisReportSummary
