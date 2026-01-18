.PHONY: install run run-server run-client clean

install:
	@echo "Installing Server Dependencies..."
	cd server && pip install -r requirements.txt
	@echo "Installing Client Dependencies..."
	cd client && npm install

run:
	@echo "Starting Development Environment..."
	@echo "Run 'make run-server' and 'make run-client' in separate terminals if this fails."
	(trap 'kill 0' SIGINT; make run-server & make run-client)

run-server:
	cd server && uvicorn main:app --reload --port 8000

run-client:
	cd client && npm run dev

clean:
	rm -rf server/__pycache__
	rm -rf client/node_modules
