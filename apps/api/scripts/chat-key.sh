#!/bin/bash
# npm run chat:key: puts the OpenAI key into the macOS keychain. The key is not shown and not written to a file.
# The hidden prompt of `security ... -w` cuts everything after 128 characters, and OpenAI's keys are longer.
service="${1:-emrecancioglu-chat-openai}"
read -rsp "OpenAI anahtarını yapıştırıp Enter'a basın (ekranda görünmez): " key
echo
key="$(printf '%s' "$key" | tr -d '[:space:]')"
if ! [[ "$key" =~ ^sk-[A-Za-z0-9_-]{20,}$ ]]; then
  echo "Bu bir OpenAI anahtarına benzemiyor (sk- ile başlamalı). Hiçbir şey kaydedilmedi."
  exit 1
fi
printf 'add-generic-password -U -a "%s" -s "%s" -w "%s"\n' "$USER" "$service" "$key" | security -i || exit 1
if [ "$(security find-generic-password -s "$service" -w)" = "$key" ]; then
  echo "Anahtar kaydedildi (${#key} karakter)."
else
  echo "Anahtar doğru kaydedilemedi."
  exit 1
fi
