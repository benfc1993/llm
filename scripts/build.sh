pnpm bundle;
node --build-sea sea-config.json;
if [[ "$OSTYPE" == "darwin" ]]; then
    codesign --sign - ./bin/llm-client;
fi
cp -r ./prompts/ ./bin/prompts/;
cp ./scripts/run.sh ./bin/llm;
