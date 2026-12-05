package br.com.fitnessproai.backend.security;

import br.com.fitnessproai.backend.usuario.Usuario;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;

@Service
public class TokenService {

    private static final Key key = Keys.secretKeyFor(SignatureAlgorithm.HS256);

    public String gerarToken(Usuario usuario) {
        Date agora = new Date();
        Date expiracao = new Date(agora.getTime() + 7200000); // 2 horas

        return Jwts.builder()
                .setIssuer("Fitness Pro AI")
                .setSubject(usuario.getEmail())
                .setIssuedAt(agora)
                .setExpiration(expiracao)
                .signWith(key)
                .compact();
    }
}