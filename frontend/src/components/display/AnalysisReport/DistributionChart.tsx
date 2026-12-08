"use client"

import styled from "styled-components"
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    ChartData,
    ChartOptions,
} from "chart.js"
import { Bar } from "react-chartjs-2"
import { argMax, shareOf } from "./insights"

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

type Props = {
    title: string
    labels: string[]
    values: number[]
    format: (value: number) => string
    height?: number
}

const PRIMARY = "rgb(22, 119, 255)" // --color-primary600
const PRIMARY_LIGHT = "rgb(145, 202, 255)" // --color-primary300

/**
 * 단일 시리즈 막대 그래프. 가장 큰 막대만 진하게 칠하고,
 * 각 구간의 값과 비중(%)은 툴팁으로 보여준다.
 */
const DistributionChart = ({ title, labels, values, format, height = 180 }: Props) => {
    const numbers = values.map((v) => Number(v) || 0)
    const peak = argMax(numbers)

    const data: ChartData<"bar"> = {
        labels,
        datasets: [
            {
                label: title,
                data: numbers,
                backgroundColor: numbers.map((_, i) => (i === peak ? PRIMARY : PRIMARY_LIGHT)),
                borderRadius: 4,
                borderSkipped: "start",
                maxBarThickness: 32,
            },
        ],
    }

    const options: ChartOptions<"bar"> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: (ctx) => `${format(ctx.parsed.y ?? 0)}(${shareOf(numbers, ctx.dataIndex).toFixed(1)}%)`,
                },
            },
        },
        scales: {
            x: { grid: { display: false }, ticks: { color: "rgb(89, 89, 89)", font: { size: 12 } } },
            y: {
                beginAtZero: true,
                border: { display: false },
                grid: { color: "rgb(240, 240, 240)" },
                ticks: { color: "rgb(140, 140, 140)", font: { size: 11 }, maxTicksLimit: 4, callback: (v) => format(Number(v)) },
            },
        },
    }

    return (
        <Figure>
            <figcaption>
                {title}
                <span>
                    가장 많은 구간 <em>{labels[peak]}</em> ({shareOf(numbers, peak).toFixed(0)}%)
                </span>
            </figcaption>
            <ChartBox style={{ height }}>
                <Bar data={data} options={options} aria-label={`${title} 막대 그래프`} role="img" />
            </ChartBox>
        </Figure>
    )
}

const Figure = styled.figure`
  margin: 0;
  padding: 14px 16px;
  border: 1px solid rgb(var(--color-neutral400));
  border-radius: 8px;
  min-width: 0;

  figcaption {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 4px 12px;
    margin-bottom: 8px;
    font-size: ${(props) => props.theme.typo.size.sm};
    line-height: ${(props) => props.theme.typo.leading.sm};
    font-weight: 500;

    span {
      font-size: ${(props) => props.theme.typo.size.xs};
      line-height: ${(props) => props.theme.typo.leading.xs};
      font-weight: 400;
      color: rgb(var(--color-neutral800));
    }
    em {
      font-style: normal;
      font-weight: 500;
      color: rgb(var(--color-neutral1100));
    }
  }
`

const ChartBox = styled.div`
  position: relative;
  width: 100%;
`

export default DistributionChart
