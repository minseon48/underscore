package com.kodong.underscore.auth.dto;

import com.kodong.underscore.auth.entity.User;
import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class UserInfoDTO {
    private String nickname;
    private String email;



    public static UserInfoDTO toUserInfo(User user){

        return UserInfoDTO.builder()
                .nickname(user.getNickname())
                .email(user.getEmail())
                .build();
    }
}
