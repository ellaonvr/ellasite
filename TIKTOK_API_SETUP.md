# Como Configurar a API do TikTok para Exibir Vídeos

## Opção 1: Usar um Backend Proxy (Recomendado - Mais Seguro)

### Passo 1: Criar um App no TikTok for Developers

1. Acesse [TikTok for Developers](https://developers.tiktok.com/)
2. Faça login com sua conta do TikTok
3. Vá em **"My Apps"** → **"Create an App"**
4. Preencha as informações:
   - **App Name**: Nome do seu app (ex: "Ella On VR Website")
   - **App Description**: Descrição do app
   - **Category**: Escolha uma categoria apropriada
   - **Website URL**: URL do seu site
   - **Redirect URI**: URL de callback (ex: `https://seusite.com/callback`)
5. Salve o **Client Key** e **Client Secret** que serão gerados

### Passo 2: Configurar OAuth

1. No painel do app, vá em **"Basic Information"**
2. Adicione os **Redirect URIs** necessários
3. Em **"Scopes"**, selecione:
   - `video.list` (para listar vídeos)

### Passo 3: Obter Access Token

#### Método A: Via OAuth Flow (Recomendado)

1. Construa a URL de autorização:
```
https://www.tiktok.com/v2/auth/authorize/?client_key=SEU_CLIENT_KEY&scope=video.list&response_type=code&redirect_uri=SUA_REDIRECT_URI&state=random_state
```

2. O usuário autoriza e você recebe um `code` no redirect_uri
3. Troque o `code` por um access token:
```bash
curl -X POST https://open.tiktokapis.com/v2/oauth/token/ \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_key=SEU_CLIENT_KEY" \
  -d "client_secret=SEU_CLIENT_SECRET" \
  -d "code=CODE_RECEBIDO" \
  -d "grant_type=authorization_code" \
  -d "redirect_uri=SUA_REDIRECT_URI"
```

#### Método B: Client Access Token (Para testes)

1. No painel do app, vá em **"Generate Token"**
2. Selecione os scopes necessários
3. Copie o token gerado

### Passo 4: Criar Backend Proxy

Crie um endpoint no seu backend que faça a chamada à API do TikTok:

**Exemplo em Node.js/Express:**
```javascript
app.post('/api/tiktok/videos', async (req, res) => {
  try {
    const response = await fetch('https://open.tiktokapis.com/v2/video/list/?fields=cover_image_url,id,title', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.TIKTOK_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        max_count: req.body.max_count || 12
      })
    });
    
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### Passo 5: Configurar no streams.html

No arquivo `streams.html`, encontre a linha:
```javascript
const TIKTOK_API_PROXY = ''; // Optional: URL to your backend proxy
```

E configure:
```javascript
const TIKTOK_API_PROXY = 'https://seusite.com/api/tiktok/videos';
```

---

## Opção 2: Token Direto (Apenas para Desenvolvimento/Testes)

⚠️ **ATENÇÃO**: Não use isso em produção! O token ficará visível no código fonte.

1. Siga os Passos 1-3 da Opção 1 para obter o access token
2. No arquivo `streams.html`, encontre:
```javascript
const TIKTOK_ACCESS_TOKEN = ''; // Add your TikTok access token here
```

3. Configure o token:
```javascript
const TIKTOK_ACCESS_TOKEN = 'seu_access_token_aqui';
```

---

## Opção 3: Usar Serviço de Terceiros (Mais Fácil)

Se não quiser configurar a API diretamente, você pode usar serviços como:

- **EmbedSocial**: https://embedsocial.com/tiktok-widget/
- **Tagembed**: https://tagembed.com/tiktok-widget/
- **Elfsight**: https://elfsight.com/tiktok-feed-widget/

Esses serviços fazem a integração automaticamente e você só precisa copiar o código de embed.

---

## Troubleshooting

### Erro: "Invalid access token"
- Verifique se o token está correto
- Verifique se o token não expirou (tokens podem expirar)
- Verifique se o scope `video.list` está habilitado

### Erro: "Insufficient permissions"
- Certifique-se de que o app tem o scope `video.list` habilitado
- Verifique se o usuário autorizou o app corretamente

### Erro CORS
- Se estiver fazendo chamadas diretas do frontend, você precisará usar um backend proxy
- O TikTok API não permite chamadas diretas do navegador por questões de segurança

---

## Recursos Úteis

- [Documentação da API TikTok](https://developers.tiktok.com/doc/tiktok-api-v2-video-list)
- [TikTok for Developers Portal](https://developers.tiktok.com/)
- [OAuth Guide](https://developers.tiktok.com/doc/tiktok-api-v2-oauth-user-access-token-management/)

