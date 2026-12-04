package com.kodong.underscore.auth.jwt;

import com.kodong.underscore.auth.dto.CustomOAuth2User;
import com.kodong.underscore.auth.dto.UserDTO;
import io.jsonwebtoken.ExpiredJwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import io.jsonwebtoken.JwtException;

import java.io.IOException;
import java.io.PrintWriter;

@RequiredArgsConstructor
public class JWTFilter extends OncePerRequestFilter {

    private final JWTUtil jwtUtil;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {

        //헤더에서 토큰 추출
        String accessToken = getAccessToken(request);
      //  String accessToken = request.getHeader("access");

        //토큰이 없으면 다음 필터로 넘김
        if(accessToken == null){
            filterChain.doFilter(request,response);
            return;
        }

        //토큰 만료 여부 확인, 만료 시 다음 필터로 넘기지 않음
        try{
            jwtUtil.isExpired(accessToken);
        }catch(ExpiredJwtException e){

            //response body
            PrintWriter printWriter = response.getWriter();
            printWriter.print("access token expired");

            //response status code
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }catch(JwtException | IllegalArgumentException e){
            //형식이 잘못된 토큰은 인증 없이 다음 필터로
            filterChain.doFilter(request,response);
            return;
        }

        //토큰이 access인지 refresh인지 확인
        String category = jwtUtil.getCategory(accessToken);

        if(!category.equals("access")){

            PrintWriter printWriter = response.getWriter();
            printWriter.print("invalid access token");

            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        //username, role 값을 획득
        String username = jwtUtil.getUsername(accessToken);
        String role = jwtUtil.getRole(accessToken);

        //userDTO를 생성하여 값 SET
        UserDTO userDTO = new UserDTO();
        userDTO.setUsername(username);
        userDTO.setRole(role);

        CustomOAuth2User customOAuth2User = new CustomOAuth2User(userDTO);

        //스프링 시큐리티 인증 토큰 생성
        Authentication authToken = new UsernamePasswordAuthenticationToken(customOAuth2User,null,customOAuth2User.getAuthorities());

        //세션에 사용자 등록
        SecurityContextHolder.getContext().setAuthentication(authToken);

        filterChain.doFilter(request,response);



    }

    private String getAccessToken(HttpServletRequest request) {
        String authorization = request.getHeader("Authorization");

        if(authorization != null && authorization.startsWith("Bearer ")){
            String token = authorization.substring(7);

            if(token.chars().filter(c -> c == '.').count() != 2){
                return null; //jwt 형식인 . 2개가 아닐 경우 토큰 없음으로 처리
            }
            return token;
        }

        return null;
    }
}
