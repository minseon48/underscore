"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import axios from "axios"
import { getToken } from "@/libs/cache"

export default function PaymentSuccessPage(){
    const router = useRouter()
    const searchParams = useSearchParams()
    const [message, setMessage] = useState("결제 확인 중...")

    const requestedRef = useRef(false)
    const confirmedRef = useRef(false)

    useEffect(() => {
            if(requestedRef.current || confirmedRef.current) return


        const paymentKey = searchParams.get("paymentKey")
        const orderId = searchParams.get("orderId")
        const rawAmount = searchParams.get("amount")
        const amount = Number(searchParams.get("amount"))



        if(!paymentKey || !orderId || Number.isNaN(amount) || amount <= 0){
            setMessage("결제 정보가 없습니다.")
            return
            }
        //비동기(getToken) 호출 전에 동기적으로 중복 진입 차단
        requestedRef.current = true

        ;(async () => {
            try {
                const token = await getToken()
                if(!token){
                    requestedRef.current = false
                    setMessage("로그인 정보가 없습니다.")
                    return
                    }
                const { data } = await axios.post(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/payment/confirm`,
                    { paymentKey, orderId, amount },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                            },
                        },
                    )
                confirmedRef.current = true

                if(data?.paymentId){
                    //결제 승인 후 이동 페이지
                    router.replace(`/mypage/payment/history/${data.paymentId}`)
                    }else{
                        router.replace("/mypage/payment/history")
                        }

                } catch(e) {
                    console. error(e)
                    //이미 승인 성공 처리가 된 경우 에러 메시지로 덮어쓰지 않음
                    if(confirmedRef.current) return

                    //재시도가 필요할 수 있으므로 요청 플래그 해제
                    requestedRef.current = false
                    setMessage("결제 승인에 실패했습니다.")
                    }
            })()
        }, [searchParams, router])

    useEffect(() => {
        console.log("[success] mounted")
        return () => console.log("[success] unmounted")

        }, [])
    return <p>{message}</p>
    }