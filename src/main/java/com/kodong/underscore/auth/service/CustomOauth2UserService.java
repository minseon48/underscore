package com.kodong.underscore.auth.service;

import com.kodong.underscore.auth.dto.*;
import com.kodong.underscore.auth.entity.User;
import com.kodong.underscore.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class CustomOauth2UserService extends DefaultOAuth2UserService {

    private final UserRepository userRepository;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);
        System.out.println(oAuth2User);

        String registrationId = userRequest.getClientRegistration().getRegistrationId();

        OAuth2Response oAuth2Response = null;

        switch (registrationId) {
            case "naver":
                oAuth2Response = new NaverResponse(oAuth2User.getAttributes());
                break;

            case "google":
                oAuth2Response = new GoogleResponse(oAuth2User.getAttributes());
                break;

            case "kakao":
                oAuth2Response = new KakaoResponse(oAuth2User.getAttributes());
                break;

            default:
                return null;
        }

        String username = oAuth2Response.getProvider() + " " + oAuth2Response.getProviderId();

        User existUser = userRepository.findByUsername(username);

        if(existUser == null){
            User user = new User();
            user.setUsername(username);
            user.setEmail(oAuth2Response.getEmail());
            user.setNickname(oAuth2Response.getName());
            user.setRole("ROLE_USER");

            userRepository.save(user);


            UserDTO userDTO = new UserDTO();
            userDTO.setUsername(username);
            userDTO.setNickname(oAuth2Response.getName());
            userDTO.setRole("ROLE_USER");
            userDTO.setNewUser(true);

            return new CustomOAuth2User(userDTO);

        }else{
            existUser.updateNameAndEmail(oAuth2Response.getName(), oAuth2Response.getEmail());
            userRepository.save(existUser);

            UserDTO userDTO = new UserDTO();
            userDTO.setRole(existUser.getRole());
            userDTO.setNickname(oAuth2Response.getName());
            userDTO.setUsername(existUser.getUsername());
            userDTO.setNewUser(false);

            return new CustomOAuth2User(userDTO);
        }


    }
}