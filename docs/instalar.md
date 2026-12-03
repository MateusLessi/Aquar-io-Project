# Instalar o Aquar.io no celular e no tablet

O app está publicado como **versão web instalável** (um PWA: abre em tela cheia, com ícone próprio, sem barra do navegador):

**https://mateuslessi.github.io/Aquar-io-Project/**

Cada mudança que passa no CI na `main` é publicada sozinha pelo fluxo **Publicar** (`.github/workflows/pages.yml`), em poucos minutos. O app instalado pega a versão nova na próxima vez que for aberto com internet.

## iPhone e iPad (Safari)

1. Abra o link no **Safari** (no iPhone, o "Adicionar à Tela de Início" só aparece no Safari).
2. Toque em **Compartilhar** (o quadrado com a seta para cima).
3. Role e toque em **Adicionar à Tela de Início** → **Adicionar**.
4. Abra pelo ícone do koi na tela inicial.

O próprio app mostra essa dica uma vez no iPhone.

## Android (celular e tablet, Chrome)

1. Abra o link no **Chrome**.
2. Toque no menu **⋮** → **Instalar app** (ou **Adicionar à tela inicial**).
3. Confirme. O ícone aparece junto dos outros apps.

## No computador (opcional)

No Chrome ou no Edge, o ícone de **instalar** aparece no fim da barra de endereço.

## Seus dados

- Tudo fica **no próprio aparelho** (um banco SQLite dentro do navegador). Celular e tablet começam cada um com o seu aquário.
- Para ver os mesmos dados nos dois, entre com a mesma conta em **Ajustes → Conta e dados** (sincroniza pelo Supabase do projeto).
- Apagar os dados do site no navegador (ou desinstalar o app no iPhone) apaga o que não estiver sincronizado. **Ajustes → Conta e dados → Exportar** guarda uma cópia.

## Por que web e não loja

A versão web não precisa de conta de desenvolvedor, de revisão da Apple ou do Google nem de build nativo, e atualiza sozinha. O projeto já tem `eas.json` para quando quisermos os apps de loja: `npx eas-cli@latest build --profile preview` gera um APK para Android e um build interno para iPhone, mas exige login numa conta Expo (e, no iPhone, uma conta Apple Developer).
