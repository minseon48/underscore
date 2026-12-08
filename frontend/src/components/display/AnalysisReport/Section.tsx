"use client"

import { ReactNode } from "react"
import styled from "styled-components"

type Props = {
    sectionKey: string
    title: string
    score: number
    scoreMax: number
    /** 섹션을 한 문장으로 요약한 해석 */
    lead?: string
    children: ReactNode
}

const AnalysisReportSection = ({ sectionKey, title, score, scoreMax, lead, children }: Props) => {
    return (
        <Section id={`report-section-${sectionKey}`}>
            <Title>
                {title}
                <em>
                    {score}
                    <small> / {scoreMax}점</small>
                </em>
            </Title>
            {lead && <Lead>{lead}</Lead>}
            <Grid>{children}</Grid>
        </Section>
    )
}

const Section = styled.section`
  padding: 20px 0;
  border-top: 1px solid rgb(var(--color-neutral500));
`

const Title = styled.h3`
  margin: 0 0 4px;
  font-size: ${(props) => props.theme.typo.size.base};
  line-height: ${(props) => props.theme.typo.leading.base};
  font-weight: 500;
  em {
    margin-left: 8px;
    color: rgb(var(--color-primary600));
    font-style: normal;
  }
  small {
    font-size: ${(props) => props.theme.typo.size.xs};
    color: rgb(var(--color-neutral700));
  }
`

const Lead = styled.p`
  margin: 0 0 12px;
  font-size: ${(props) => props.theme.typo.size.sm};
  line-height: ${(props) => props.theme.typo.leading.sm};
  color: rgb(var(--color-neutral900));
`

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 8px;
`

export const FullWidth = styled.div`
  grid-column: 1 / -1;
`

export const EmptyText = styled.p`
  grid-column: 1 / -1;
  margin: 0;
  padding: 16px;
  border-radius: 8px;
  background: rgb(var(--color-neutral200));
  font-size: ${(props) => props.theme.typo.size.sm};
  color: rgb(var(--color-neutral800));
`

export const StatList = styled.dl`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 6px 12px;
  margin: 0;
  padding: 14px 16px;
  border: 1px solid rgb(var(--color-neutral400));
  border-radius: 8px;
  font-size: ${(props) => props.theme.typo.size.sm};
  line-height: ${(props) => props.theme.typo.leading.sm};

  dt {
    color: rgb(var(--color-neutral800));
  }
  dd {
    margin: 0;
    text-align: right;
    color: rgb(var(--color-neutral1100));
    font-weight: 500;
  }
  dd small {
    margin-left: 4px;
    font-weight: 400;
    font-size: ${(props) => props.theme.typo.size.xs};
    color: rgb(var(--color-neutral700));
  }
`

export default AnalysisReportSection
