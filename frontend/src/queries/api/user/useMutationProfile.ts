import axios, { AxiosError } from "axios"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { getCacheKey, getToken } from "@/libs/cache"
import { userKey } from "@/queries/api/user"
import { TypeFetchList } from "@/types/cache"

export type TypePostProfileParams = {
  nickname: string
}

export type TypePostProfileResult = {
    nickname: string
    email: string | null
    }

export const postProfile: TypeFetchList<TypePostProfileResult, null, TypePostProfileParams> = async (
  key,
  { nickname },
) => {
  const token = await getToken()
  const { data } = await axios.post(
    `${process.env.NEXT_PUBLIC_API_URL}/api/user/edit`,
    {
      nickname
    },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  )
  return data
}

const useMutationProfile = () => {
  const queryClient = useQueryClient()

  const handleOnSuccess = () => {
    queryClient.invalidateQueries({ queryKey: getCacheKey(userKey).profile.default.toKey() })
  }

  const { mutateAsync: postProfileAsync, status: postProfileStatus } = useMutation<
    TypePostProfileResult,
    AxiosError,
    TypePostProfileParams
  >({
    mutationFn: async ({ nickname }) => {
      const data = await postProfile(null, { nickname })
      return data
    },
    onSuccess: () => {
      handleOnSuccess()
    },
    onError: (error) => {
      if(error.response?.status === 409){
          alert("이미 사용 중인 닉네임입니다.")
          }else{
               alert("저장 실패!")
              }
      console.error(error)
    },
  })

  return {
    postProfileAsync,
    postProfileStatus,
  }
}

export default useMutationProfile
