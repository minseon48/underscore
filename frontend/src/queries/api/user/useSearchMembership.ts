import axios from "axios"
import { useQuery } from "@tanstack/react-query"
import { getCacheKey, getToken } from "@/libs/cache"
import { userKey } from "@/queries/api/user"
import { TypeFetchList } from "@/types/cache"

export type TypeSearchMembershipResult = {
  isSubscribed: boolean
  subscriptionCode: string
  effectiveDate?: Date
  expirationDate?: Date
  daysUntilExpiration?: number | null
  showRenewalNotice?: boolean
  paymentMethod?: string
  paymentInfo?: string
  paymentAmount?: number
  refundAmount?: number
}

export const fetchSearchMembership: TypeFetchList<TypeSearchMembershipResult, null> = async (key) => {
  const token = await getToken()
  const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/membership`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
  return data
}

const useSearchMembership = (options?: {enabled?:boolean }) => {
  const context = useQuery({
    queryKey: getCacheKey(userKey).membership.default.toKey(),
    queryFn: async () => {
      const data = await fetchSearchMembership(null, {})
      return data
    },
    enabled: options?.enabled ?? true
  })

  return {
    ...context,
  }
}

export default useSearchMembership
