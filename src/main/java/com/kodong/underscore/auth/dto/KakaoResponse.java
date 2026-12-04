package com.kodong.underscore.auth.dto;

import java.util.Map;

public class KakaoResponse implements OAuth2Response{
    private final Map<String, Object> attribute;

    public KakaoResponse(Map<String, Object> attribute) {
        this.attribute = attribute;
    }

    @Override
    public String getProvider() {
        return "kakao";
    }

    @Override
    public String getProviderId() {
        return attribute.get("id").toString();
    }

    @Override
    public String getEmail() {
        return "null";
    }

    @Override
    public String getName() {
        Object account = attribute.get("kakao_account");
        if (account instanceof Map<?, ?> accountMap) {
            Object profile = accountMap.get("profile");
            if (profile instanceof Map<?, ?> profileMap) {
                Object nickname = profileMap.get("nickname");
                if (nickname != null) return nickname.toString();
            }
        }
        return null;
    }
}
