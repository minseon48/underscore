"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import axios from "axios"
import { getToken } from "@/libs/cache"

type ConfirmResult = { paymentId?: number }

// 컴포넌트 밖: 재마운트돼도 유지됨
const confirmPromises = new Map<string, Promise<ConfirmResult>>()

const confirmOnce = (paymentKey: string, orderId: string, amount: number) => {
    if (!confirmPromises.has(orderId)) {
        const p = (async () => {
            const token = await getToken()
            if (!token) throw new Error("no token")
            const { data } = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/api/payment/confirm`,
                { paymentKey, orderId, amount },
                { headers: { Authorization: `Bearer ${token}` } },
            )
            return data as ConfirmResult
        })()
        // 실패하면 재시도할 수 있게 제거
        p.catch(() => confirmPromises.delete(orderId))
        confirmPromises.set(orderId, p)
    }
    return confirmPromises.get(orderId)!
}

export default function PaymentSuccessPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [message, setMessage] = useState("결제 확인 중...")

    useEffect(() => {
        const paymentKey = searchParams.get("paymentKey")
        const orderId = searchParams.get("orderId")
        const amount = Number(searchParams.get("amount"))

        if (!paymentKey || !orderId || Number.isNaN(amount) || amount <= 0) {
            setMessage("결제 정보가 없습니다.")
            return
        }

        let cancelled = false
        confirmOnce(paymentKey, orderId, amount)
            .then((data) => {
                if (cancelled) return
                if (data?.paymentId) {
                    router.replace(`/mypage/payment/history/${data.paymentId}`)
                } else {
                    router.replace("/mypage/payment/history")
                }
            })
            .catch((e) => {
                console.error(e)
                if (!cancelled) setMessage("결제 승인에 실패했습니다.")
            })

        return () => {
            cancelled = true
        }
    }, [searchParams, router])

    useEffect(() => {
        console.log("[success] mounted")
        return () => console.log("[success] unmounted")
    }, [])

    return <p>{message}</p>
}