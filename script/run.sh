trap "kill 0" SIGINT
( OLLAMA_CONTEXT_LENGTH=64000 ollama serve &)
./bin/llm-search
