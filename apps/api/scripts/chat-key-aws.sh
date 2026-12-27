#!/bin/bash
# npm run chat:key:aws: copies the OpenAI key from the macOS keychain into the SSM parameter that the Lambda reads.
# A plain String parameter, because SecureString does not work in this account (CLAUDE.md). The key goes through
# standard input, so it is in no file, no command line and no history. Run it again after changing the key.
set -o pipefail
name="/emrecancioglu-personal-site/openai-api-key"
key="$(security find-generic-password -s emrecancioglu-chat-openai -w 2>/dev/null)"
if ! [[ "$key" =~ ^sk-[A-Za-z0-9_-]{20,}$ ]]; then
  echo "Anahtar Zinciri'nde geçerli bir OpenAI anahtarı yok. Önce: npm run chat:key"
  exit 1
fi
if version="$(printf '%s' "$key" |
  aws ssm put-parameter --region eu-north-1 --name "$name" --type String --overwrite --value file:///dev/stdin --query Version --output text)"; then
  echo "Anahtar AWS'ye eklendi (sürüm $version)."
else
  echo "Anahtar AWS'ye eklenemedi. Yukarıdaki hata iletisini paylaşabilirsiniz; anahtarı içermez."
  exit 1
fi
