"use client"

import styled from "styled-components"
import { TypeMetricComparison } from "@/queries/api/map/useSearchAnalysisReport"
import { seoulTopPercent } from "./insights"

type Props = {
    title: string
    comparison: TypeMetricComparison | null | undefined
    siGunGu?: string
    format: (value: number) => string
    /** 순위 문구: 값이 클수록 좋은 지표면 "상위", 아니면 "많은 순" 처럼 중립 표현 */
    rankLabel?: "top" | "neutral"
}

/** 이 동네 / 자치구 평균 / 서울 평균을 가로 막대로 비교 */
const ComparisonBars = ({ title, comparison, siGunGu, format, rankLabel = "top" }: Props) => {
    if (!comparison) return null

    const rows = [
        { label: "이 동네", value: comparison.value, highlight: true },
        { label: `${siGunGu ?? "자치구"} 평균`, value: comparison.guAverage, highlight: false },
        { label: "서울 평균", value: comparison.seoulAverage, highlight: false },
    ]
    const max = Math.max(...rows.map((r) => r.value), 1)

    return (
        <Wrapper>
            <Head>
                <strong>{title}</strong>
                <Rank>
                    {rankLabel === "top"
                        ? `서울 ${comparison.seoulTotal}개 동 중 ${comparison.seoulRank}위 · 상위 ${seoulTopPercent(comparison)}%`
                        : `서울 ${comparison.seoulTotal}개 동 중 ${comparison.seoulRank}번째로 많음`}
                </Rank>
            </Head>
            <dl>
                {rows.map((row) => (
                    <Row key={row.label}>
                        <dt>{row.label}</dt>
                        <dd>
                            <Track>
                                <Bar $ratio={row.value / max} $highlight={row.highlight} />
                            </Track>
                            <Value $highlight={row.highlight}>{format(row.value)}</Value>
                        </dd>
                    </Row>
                ))}
            </dl>
        </Wrapper>
    )
}

const Wrapper = styled.div`
  padding: 14px 16px;
  border: 1px solid rgb(var(--color-neutral400));
  border-radius: 8px;

  dl {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
  }
`

const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 12px;
  margin-bottom: 10px;
  font-size: ${(props) => props.theme.typo.size.sm};
  line-height: ${(props) => props.theme.typo.leading.sm};

  strong {
    font-weight: 500;
  }
`

const Rank = styled.span`
  font-size: ${(props) => props.theme.typo.size.xs};
  line-height: ${(props) => props.theme.typo.leading.xs};
  color: rgb(var(--color-neutral800));
`

const Row = styled.div`
  display: grid;
  grid-template-columns: 96px 1fr;
  align-items: center;
  gap: 8px;
  font-size: ${(props) => props.theme.typo.size.xs};
  line-height: ${(props) => props.theme.typo.leading.xs};

  dt {
    color: rgb(var(--color-neutral800));
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  dd {
    display: grid;
    grid-template-columns: 1fr 112px;
    align-items: center;
    gap: 8px;
    margin: 0;
  }
`

const Track = styled.div`
  height: 10px;
`

const Bar = styled.div<{ $ratio: number; $highlight: boolean }>`
  width: ${(props) => Math.max(props.$ratio * 100, 1)}%;
  height: 100%;
  border-radius: 0 4px 4px 0;
  background: ${(props) => (props.$highlight ? "rgb(var(--color-primary600))" : "rgb(var(--color-neutral600))")};
`

const Value = styled.span<{ $highlight: boolean }>`
  text-align: right;
  color: rgb(var(--color-neutral1100));
  font-weight: ${(props) => (props.$highlight ? 500 : 400)};
`

export default ComparisonBars
