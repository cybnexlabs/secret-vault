# Changelog

## [0.8.0](https://github.com/cybnexlabs/secret-vault/compare/secretvault-backend-v0.7.0...secretvault-backend-v0.8.0) (2026-02-02)


### Features

* **backend:** add global rate limiting with slowapi ([d0bf86d](https://github.com/cybnexlabs/secret-vault/commit/d0bf86dfd589f40012d61e760f2b0ab9bf22e916))
* **backend:** Implement global rate limiting with SlowAPI ([4a95384](https://github.com/cybnexlabs/secret-vault/commit/4a9538446fe9e4e1a83d4dcb8d760be6f2d5aa90))


### Bug Fixes

* **backend:** address code review feedback for rate limiting tests ([8329d37](https://github.com/cybnexlabs/secret-vault/commit/8329d37e4b3220f095d264e97d92b9196acf11df))
* **backend:** reset rate limiter between tests ([c757b5a](https://github.com/cybnexlabs/secret-vault/commit/c757b5a3299bead04a1103061f523f1c5ef340b7))


### Documentation

* **backend:** add comprehensive slowapi security and compliance review ([179cad9](https://github.com/cybnexlabs/secret-vault/commit/179cad9e68f69e3a6cda03fefcec86277470492b))
* **backend:** add rate limiting env vars to .env files ([63dd568](https://github.com/cybnexlabs/secret-vault/commit/63dd56894ccd83637b0fabe758424bc2b2d9451a))
* **decisions:** remove duplicate slowapi review from backend/docs ([310a2aa](https://github.com/cybnexlabs/secret-vault/commit/310a2aad79f0aa8112c859047d99e37b80b1e34c))

## [0.7.0](https://github.com/cybnexlabs/secret-vault/compare/secretvault-backend-v0.6.0...secretvault-backend-v0.7.0) (2026-01-31)


### Features

* **backend:** add stats endpoint for secrets ([e02ebfc](https://github.com/cybnexlabs/secret-vault/commit/e02ebfca06d05f2be0b420a34b77c5a3df43b343))
* **backend:** improve audit logs and view table ([2bce29a](https://github.com/cybnexlabs/secret-vault/commit/2bce29a160f64dad2af90787fb8c4975f53a1141))


### Bug Fixes

* **backend:** expire in secret issue ([62f2a7b](https://github.com/cybnexlabs/secret-vault/commit/62f2a7b74f068cfa8a64392fae5c0d82b5be2ed6))
* **backend:** formatting issue ([1e9612d](https://github.com/cybnexlabs/secret-vault/commit/1e9612dc19978b2fed7c0b73c1e42ac8e81c9fb6))
* **backend:** secret filtering issue ([70800d3](https://github.com/cybnexlabs/secret-vault/commit/70800d380816c34fe7f902e22832b7e69701ed2d))
* **backend:** secret filtering issue v2 ([2b600db](https://github.com/cybnexlabs/secret-vault/commit/2b600db51015bff1b36d4346fe449f4e9eb0c7b9))
* **backend:** secret filtering issue v3 ([6a239eb](https://github.com/cybnexlabs/secret-vault/commit/6a239eb503f16458fe16ff95bd85150558c1c598))

## [0.6.0](https://github.com/cybnexlabs/secret-vault/compare/secretvault-backend-v0.5.1...secretvault-backend-v0.6.0) (2026-01-30)


### Features

* **backend:** add random secret generation endpoint ([d9b4ee9](https://github.com/cybnexlabs/secret-vault/commit/d9b4ee935dece9543c16e184d38e8a36987eeb42))

## [0.5.1](https://github.com/cybnexlabs/secret-vault/compare/secretvault-backend-v0.5.0...secretvault-backend-v0.5.1) (2026-01-29)


### Bug Fixes

* **backend:** remove check username availability ([2abbdd6](https://github.com/cybnexlabs/secret-vault/commit/2abbdd6505bc03411e7a61664a1b2b7c777cd992))

## [0.5.0](https://github.com/cybnexlabs/secret-vault/compare/secretvault-backend-v0.4.0...secretvault-backend-v0.5.0) (2026-01-28)


### Features

* **backend:** add team stats endpoint ([6062f89](https://github.com/cybnexlabs/secret-vault/commit/6062f89a51f72a7c6510ed244eeb4da5e771a9e6))


### Bug Fixes

* **backend:** issue with alembic migrations ([fcf6771](https://github.com/cybnexlabs/secret-vault/commit/fcf67710c7549711dd2a3095e1db69727883157c))
* **backend:** remove refresh_token from body in response ([713b386](https://github.com/cybnexlabs/secret-vault/commit/713b386ef74c64b024f3ba0473b8183737a4e86a))

## [0.4.0](https://github.com/cybnexlabs/secret-vault/compare/secretvault-backend-v0.3.2...secretvault-backend-v0.4.0) (2026-01-28)


### Features

* **backend:** add API endpoints for secret logs, versions, and rollback ([11d14c5](https://github.com/cybnexlabs/secret-vault/commit/11d14c5ac3be96128a4a1db7dd66e4c1a36de635))
* **backend:** add database schema, models, and services for secret logs and versioning ([d2f954f](https://github.com/cybnexlabs/secret-vault/commit/d2f954f5824f0c33a43303cb484c531fade58fdd))


### Bug Fixes

* **backend:** ruff formatting issue ([c1dda7a](https://github.com/cybnexlabs/secret-vault/commit/c1dda7ac36d4cd77e9657c49ee24cace6d820c5e))
* **backend:** tests issues ([e95496b](https://github.com/cybnexlabs/secret-vault/commit/e95496bb109f88cf02ad9b6431c7082c8dab221e))
* merge router.py - add both secret_logs and users routers ([4d6f8ab](https://github.com/cybnexlabs/secret-vault/commit/4d6f8abb45427d53430ba5f5bf19e9b871bc9481))
* resolve linting and type errors ([34a5ffe](https://github.com/cybnexlabs/secret-vault/commit/34a5ffe04f7a805289ea0c2ef053215b599ff85e))
* resolve merge conflict - include both secret_logs and users routers ([20456f8](https://github.com/cybnexlabs/secret-vault/commit/20456f89d760617e9804ebf1f2035f7bb755688a))

## [0.3.2](https://github.com/cybnexlabs/secret-vault/compare/secretvault-backend-v0.3.1...secretvault-backend-v0.3.2) (2026-01-28)


### Bug Fixes

* **backend:** change formatting ([0c9346c](https://github.com/cybnexlabs/secret-vault/commit/0c9346c2dc9b939e2a5f6ebefca9239ad59e7518))
* **backend:** formatting issue ([6b8bb93](https://github.com/cybnexlabs/secret-vault/commit/6b8bb93344177c9268ee366392734161cb2aa39a))
* **backend:** rebase tests fixes from copilot ([940f9ce](https://github.com/cybnexlabs/secret-vault/commit/940f9ce26a22cf94b323bf8be009606b06fd54b6))

## [0.3.1](https://github.com/cybnexlabs/secret-vault/compare/secretvault-backend-v0.3.0...secretvault-backend-v0.3.1) (2026-01-28)


### Bug Fixes

* **backend:** add auth rate limitting and fix another issues ([4404959](https://github.com/cybnexlabs/secret-vault/commit/44049592b6d251b9b1f9e633062b08dfc55e76f3))

## [0.3.0](https://github.com/cybnexlabs/secret-vault/compare/secretvault-backend-v0.2.1...secretvault-backend-v0.3.0) (2026-01-28)


### Features

* **backend:** Add OAuth authorize endpoint and CSRF state validation ([f6e53a0](https://github.com/cybnexlabs/secret-vault/commit/f6e53a073c7ffa40e35b144d4e20b091488d35df))


### Bug Fixes

* Address code review feedback - prevent infinite loop and add cleanup ([7077021](https://github.com/cybnexlabs/secret-vault/commit/7077021d01166ef356100724a6f07520f9b11fe4))
* **backend:** Use timezone-aware datetime to avoid deprecation warning ([59697b6](https://github.com/cybnexlabs/secret-vault/commit/59697b6cdca88673a7f6eb5b2f7975807ab76c9b))

## [0.2.1](https://github.com/cybnexlabs/secret-vault/compare/secretvault-backend-v0.2.0...secretvault-backend-v0.2.1) (2026-01-26)


### Bug Fixes

* **backend:** only set HSTS header on HTTPS requests ([6b1f5e4](https://github.com/cybnexlabs/secret-vault/commit/6b1f5e46ae3d86bd7a55033b8b2aa9ca6afd8c5c))
* **backend:** only set HSTS header on HTTPS requests ([81ab28f](https://github.com/cybnexlabs/secret-vault/commit/81ab28fd62b0c18813c92cd50badbdbd28be4bbb))
* **backend:** remove refresh_token from register endpoint JSON response ([3dde8f4](https://github.com/cybnexlabs/secret-vault/commit/3dde8f4e962cf48f563e23fe264f58a18afdf420))
* **backend:** remove refresh_token from RegisterResponse JSON body ([c7b65d6](https://github.com/cybnexlabs/secret-vault/commit/c7b65d6bde467cae2186ba6c1190a0e72317a3df))

## [0.2.0](https://github.com/cybnexlabs/secret-vault/compare/secretvault-backend-v0.1.0...secretvault-backend-v0.2.0) (2026-01-22)


### Features

* **backend:** add email/password auth ([119552b](https://github.com/cybnexlabs/secret-vault/commit/119552bc081b70ef45711945f3ede6c6360eba11))
* **backend:** add email/password auth ([7ef52a2](https://github.com/cybnexlabs/secret-vault/commit/7ef52a2317d679c732e5d1a866824e22ed213f9c))

## [0.1.0](https://github.com/cybnexlabs/secret-vault/compare/secretvault-backend-v0.0.8...secretvault-backend-v0.1.0) (2026-01-17)


### Features

* **backend:** add FastAPI boilerplate with auth, secrets, and teams API ([e74fd0a](https://github.com/cybnexlabs/secret-vault/commit/e74fd0a494bd5f54688ffa8a52d608715e88ba18))
* **backend:** add FastAPI boilerplate with auth, secrets, and teams API ([3a7cc14](https://github.com/cybnexlabs/secret-vault/commit/3a7cc14ae7b686fdf90b6c87fd27ca56eec69a1d))
* **frontend:** add react + typescript frontend boilerplate and setup versioning ([2f98429](https://github.com/cybnexlabs/secret-vault/commit/2f98429cc374b3f1a4395c2ea2f9470bf4fc94ee))
* **frontend:** add react + typescript frontend boilerplate and setup versioning ([ea1aa13](https://github.com/cybnexlabs/secret-vault/commit/ea1aa133d14288fdf32d806b313bff0b7c7ea5f7))
