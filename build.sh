pnpm bundle;
node --build-sea sea-config.json;
if [[ "$OSTYPE" == "darwin" ]]; then
    codesign --sign - ./bin/llm-search;
fi
cp -r ./src/prompts/ ./bin/prompts/;
cp ./script/run.sh ./bin/run;
