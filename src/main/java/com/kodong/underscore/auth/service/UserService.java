package com.kodong.underscore.auth.service;

import com.kodong.underscore.auth.dto.UserEditRequest;
import com.kodong.underscore.auth.dto.UserInfoDTO;
import com.kodong.underscore.auth.entity.User;
import com.kodong.underscore.auth.repository.UserRepository;
import lombok.Builder;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Objects;

@RequiredArgsConstructor
@Service
public class UserService {

    private final UserRepository userRepository;

    public UserInfoDTO getUsers(String username){
        User users = userRepository.findByUsername(username);

        String name = users.getNickname();
        String email = users.getEmail();


        UserInfoDTO userInfo = UserInfoDTO.builder()
                .nickname(name)
                .email(email)
                .build();


        return userInfo;

    }


    @Transactional
    public UserInfoDTO updateUserInfo(String username,UserEditRequest editRequest){
        User user = userRepository.findByUsername(username);
        String newNickname = editRequest.getNickname().trim();

        if(user == null){
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"사용자를 찾을 수 없습니다.");
        }

        if(user.getNickname().equals(newNickname)){
            return UserInfoDTO.toUserInfo(user);
        }

        if(userRepository.existsByNickname(newNickname)){
            throw new IllegalStateException("이미 사용 중인 닉네임입니다.");
        }

        user.updateNickname(newNickname);
        User editUser = userRepository.save(user);

        return UserInfoDTO.toUserInfo(editUser);
    }
}
