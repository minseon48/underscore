import {
    TypeMetricComparison,
    TypeSearchAnalysisReportResult,
} from "@/queries/api/map/useSearchAnalysisReport"

export const TIME_ZONE_LABELS = ["00~06시", "06~11시", "11~14시", "14~17시", "17~21시", "21~24시"]
export const DAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"]
export const AGE_LABELS = ["10대", "20대", "30대", "40대", "50대", "60대 이상"]

/**
 * 항목별 점수 만점 — labels 순서(유동인구, 점포, 지출, 상주인구, 상권, 매출)와 동일.
 * 백엔드 *BatchConfig.calculateScore 의 최댓값과 맞춰야 한다.
 */
export const SCORE_MAX = [15, 15, 15, 20, 20, 20]
export const SCORE_MAX_TOTAL = SCORE_MAX.reduce((a, b) => a + b, 0)

export type Tone = "good" | "bad" | "neutral"

export type Insight = {
    title: string
    text: string
    tone: Tone
}

// ───────── 포맷 ─────────

export const formatNumber = (value: number) => Math.round(value).toLocaleString("ko-KR")

/** 1억 2,300만원 / 4,500만원 / 9,800원 */
export const formatWon = (value: number) => {
    const won = Math.round(value)
    const eok = Math.floor(won / 100_000_000)
    const man = Math.floor((won % 100_000_000) / 10_000)
    if (eok > 0) return man > 0 ? `${eok.toLocaleString("ko-KR")}억 ${man.toLocaleString("ko-KR")}만원` : `${eok.toLocaleString("ko-KR")}억원`
    if (man > 0) return `${man.toLocaleString("ko-KR")}만원`
    return `${won.toLocaleString("ko-KR")}원`
}

export const formatPercent = (value: number, digits = 1) => `${value.toFixed(digits)}%`

/** "20261" → "2026년 1분기" */
export const formatQuarter = (code?: string) =>
    code && code.length === 5 ? `${code.slice(0, 4)}년 ${code.slice(4)}분기` : ""

// ───────── 계산 ─────────

const sum = (values: number[]) => values.reduce((acc, v) => acc + (Number(v) || 0), 0)

export const argMax = (values: number[]) =>
    values.reduce((best, v, i) => (Number(v) > Number(values[best]) ? i : best), 0)

export const shareOf = (values: number[], index: number) => {
    const total = sum(values)
    return total > 0 ? (Number(values[index]) / total) * 100 : 0
}

/** 서울 평균 대비 증감률(%) */
export const diffFromSeoul = (c: TypeMetricComparison) =>
    c.seoulAverage > 0 ? ((c.value - c.seoulAverage) / c.seoulAverage) * 100 : 0

/** 서울 상위 n% (1% 미만은 1%로 표시) */
export const seoulTopPercent = (c: TypeMetricComparison) =>
    c.seoulTotal > 0 ? Math.max(1, Math.round((c.seoulRank / c.seoulTotal) * 100)) : 100

/**
 * 서울 평균과의 차이를 문장으로.
 * higherIsBetter=false 인 지표(폐업률, 경쟁 점포 수)는 높을수록 bad 톤.
 */
export const describeDiff = (c: TypeMetricComparison, higherIsBetter = true): { text: string; tone: Tone } => {
    const diff = diffFromSeoul(c)
    if (Math.abs(diff) < 5) return { text: "서울 평균과 비슷해요", tone: "neutral" }
    const higher = diff > 0
    const good = higher === higherIsBetter
    return {
        text: `서울 평균보다 ${Math.abs(diff).toFixed(0)}% ${higher ? "높아요" : "낮아요"}`,
        tone: good ? "good" : "bad",
    }
}

export const scoreGrade = (totalScore: number) => {
    const ratio = totalScore / SCORE_MAX_TOTAL
    if (ratio >= 0.8) return { label: "매우 우수", tone: "good" as Tone }
    if (ratio >= 0.6) return { label: "우수", tone: "good" as Tone }
    if (ratio >= 0.4) return { label: "보통", tone: "neutral" as Tone }
    return { label: "주의 필요", tone: "bad" as Tone }
}

/** 서울시 상권변화지표: 운영 영업개월 / 폐업 영업개월이 서울 평균보다 높은지(H) 낮은지(L) */
export const TRADE_AREA_DESCRIPTIONS: Record<string, { summary: string; detail: string; tone: Tone }> = {
    LL: {
        summary: "다이나믹",
        detail: "새로 문 여는 가게도, 문 닫는 가게도 많은 변화가 빠른 상권이에요. 진입 기회는 있지만 초기 경쟁력이 중요해요.",
        tone: "neutral",
    },
    LH: {
        summary: "상권 확장",
        detail: "신규 점포가 늘고 있고, 폐업한 가게도 비교적 오래 버텼던 성장 중인 상권이에요.",
        tone: "good",
    },
    HH: {
        summary: "정체",
        detail: "오래 영업한 가게가 많고 변화가 적은 안정적인 상권이에요. 기존 단골층을 뚫을 차별화가 필요해요.",
        tone: "neutral",
    },
    HL: {
        summary: "상권 축소",
        detail: "기존 점포는 오래 버티지만 새로 들어온 가게는 빨리 문을 닫는 상권이에요. 신규 진입 시 주의가 필요해요.",
        tone: "bad",
    },
}

// ───────── 인사이트 ─────────

export const buildInsights = (data: TypeSearchAnalysisReportResult): Insight[] => {
    const insights: Insight[] = []
    const comparison = data.comparisonInfo
    const selling = data.sellingInfo
    const index = data.indexQuarterlyQuotientInfo
    const floating = data.floatingPopulationInfo

    // 점포 점수(StoreBatchConfig)와 같은 기준: 점포당 매출이 높을수록 수요 대비 공급에 여유가 있다
    if (comparison?.sellingAmountPerStore) {
        const c = comparison.sellingAmountPerStore
        const { text, tone } = describeDiff(c)
        const storeText = comparison.storeCount ? `같은 업종 점포 ${formatNumber(comparison.storeCount.value)}개, ` : ""
        const saturation = tone === "good" ? " 수요 대비 점포에 여유가 있어요." : tone === "bad" ? " 수요 대비 점포가 많은 포화 상태예요." : ""
        insights.push({
            title: "수익성·경쟁",
            text: `${storeText}점포당 매출 ${formatWon(c.value)}으로 ${text} (서울 상위 ${seoulTopPercent(c)}%).${saturation}`,
            tone,
        })
    }

    if (selling) {
        const genders = [selling.maleSellingAmount, selling.femaleSellingAmount]
        const mainGender = argMax(genders)
        const mainAge = argMax(selling.ageGradeSellingAmounts)
        insights.push({
            title: "주 고객층",
            text: `매출의 ${formatPercent(shareOf(genders, mainGender), 0)}가 ${mainGender === 0 ? "남성" : "여성"}, ${formatPercent(shareOf(selling.ageGradeSellingAmounts, mainAge), 0)}가 ${AGE_LABELS[mainAge]} 고객에게서 나와요.`,
            tone: "neutral",
        })

        const peakDay = argMax(selling.dayOfWeekSellingAmounts)
        const peakTime = argMax(selling.timeZoneSellingAmounts)
        const weekendShare = shareOf([selling.midweekSellingAmount, selling.weekendSellingAmount], 1)
        insights.push({
            title: "매출 피크",
            text: `${DAY_LABELS[peakDay]}요일, ${TIME_ZONE_LABELS[peakTime]}에 매출이 가장 많아요. 주말 매출 비중은 ${formatPercent(weekendShare, 0)}예요.`,
            tone: "neutral",
        })
    }

    if (comparison?.closingRate) {
        const { text, tone } = describeDiff(comparison.closingRate, false)
        insights.push({
            title: "폐업 위험",
            text: `폐업률 ${formatPercent(comparison.closingRate.value)}로 ${text}.`,
            tone,
        })
    }

    if (index) {
        const area = TRADE_AREA_DESCRIPTIONS[index.tradeAreaChangeIndex]
        if (area) {
            insights.push({ title: "상권 유형", text: `${area.summary} 상권 — ${area.detail}`, tone: area.tone })
        }
    }

    if (floating?.timeZoneFloatingPopulationCounts?.length) {
        const peak = argMax(floating.timeZoneFloatingPopulationCounts)
        const sellingPeak = selling ? argMax(selling.timeZoneSellingAmounts) : peak
        insights.push({
            title: "유동인구",
            text:
                peak === sellingPeak
                    ? `유동인구도 ${TIME_ZONE_LABELS[peak]}에 가장 많아 매출 피크와 겹쳐요.`
                    : `유동인구는 ${TIME_ZONE_LABELS[peak]}에 가장 많지만 매출 피크는 ${TIME_ZONE_LABELS[sellingPeak]}예요. 영업시간 전략에 참고하세요.`,
            tone: "neutral",
        })
    }

    return insights
}
