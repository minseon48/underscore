import { useEffect, useRef, useState } from "react"
import Cookies from "js-cookie"
import axios from "axios"

const isTokenExpired = (token: string) => {
    try{
        const payload = JSON.parse(atob(token.split(".")[1]))
        const exp = payload.exp * 1000
        return Date.now() >= exp
        }catch{
            return true//만료
            }
    }

let reissuePromise: Promise<string | null> | null = null

const reissueOnce = () => {
    if(!reissuePromise){
        reissuePromise = axios
            .post(
                  `${process.env.NEXT_PUBLIC_API_URL}/reissue`,
                   {},
                   { withCredentials: true}
                )
                .then((res) =>
                    res.headers["authorization"]?.replace(/^Bearer\s+/i,"") ?? null
                )
                .finally(() => {
                    reissuePromise = null

                })
            }
        return reissuePromise
    }

const useInitToken = () => {
    const [tokenReady, setTokenReady] = useState(false)
    const calledRef = useRef(false)

    useEffect(() => {
        if(calledRef.current) return
        calledRef.current = true

        const token = Cookies.get("authToken")

        if(token && !isTokenExpired(token)){
            setTokenReady(true)
            return
            }

        const init = async () => {
            try{
                const newToken = await reissueOnce()

                if(newToken){
                    Cookies.set("authToken", newToken, { path: "/"})
                    setTokenReady(true)
                    }
                }catch (e){
                    console.error(e)

                    //다른 호출이 이미 토큰을 저장했을 수 있으니 한번더 확인
                    const saved = Cookies.get("authToken")
                    if(saved && !isTokenExpired(saved)){
                        setTokenReady(true)
                        return
                        }

                    if(!window.location.pathname.startsWith("/auth")){
                        window.location.href = "/auth/join"
                        }
                    }
                }
                init()
                }, [])
                return { tokenReady }
                }

export default useInitToken