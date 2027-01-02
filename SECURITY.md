# Segurança

Encontrou uma falha? Não abra uma issue pública. Use **Security → Report a vulnerability** neste repositório (aviso privado).

## O que o jogo faz para se proteger

- **Conta a partir da segunda missão.** Sem conta, o progresso fica só no navegador (`rat-rl:v1`) e nada de login é carregado. Com conta (Supabase, PKCE), cada pessoa só lê e grava a própria linha em `progresso_rl` (RLS).
- **As suas mesas não saem do aparelho.** O que se desenha na oficina livre e no projeto é treinado no navegador e fica guardado só nele.
- **O Python da pessoa roda em um worker**, no próprio navegador, com limite de 8 segundos. O Pyodide vem do jsDelivr em versão fixa.
- **Certificado conferido no servidor**: o código `CF-RAT-…` exige as 36 missões e o projeto final (mínimo 37).
- **Métricas anônimas**: só eventos, nunca o que a pessoa digita. Dá para desligar; Do Not Track e Global Privacy Control são respeitados.
- **Content Security Policy** em todas as páginas, sem script ou estilo inline.
- **Biblioteca de login versionada** e conferida por SHA-256 no CI.
- **CI só de leitura**, com o teste de segurança comum da Code Fauna.
