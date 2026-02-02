<!-- markdownlint-disable MD024-->
# **Change Log** 📜📝

All notable changes to the "**secret-vault**"  will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.13.0](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.12.0...secret-vault-v0.13.0) (2026-02-02)


### Features

* **backend:** add global rate limiting with slowapi ([d0bf86d](https://github.com/cybnexlabs/secret-vault/commit/d0bf86dfd589f40012d61e760f2b0ab9bf22e916))
* **backend:** Implement global rate limiting with SlowAPI ([4a95384](https://github.com/cybnexlabs/secret-vault/commit/4a9538446fe9e4e1a83d4dcb8d760be6f2d5aa90))


### Bug Fixes

* **backend:** address code review feedback for rate limiting tests ([8329d37](https://github.com/cybnexlabs/secret-vault/commit/8329d37e4b3220f095d264e97d92b9196acf11df))
* **backend:** reset rate limiter between tests ([c757b5a](https://github.com/cybnexlabs/secret-vault/commit/c757b5a3299bead04a1103061f523f1c5ef340b7))


### Documentation

* **backend:** add comprehensive slowapi security and compliance review ([179cad9](https://github.com/cybnexlabs/secret-vault/commit/179cad9e68f69e3a6cda03fefcec86277470492b))
* **backend:** add rate limiting env vars to .env files ([63dd568](https://github.com/cybnexlabs/secret-vault/commit/63dd56894ccd83637b0fabe758424bc2b2d9451a))
* **decisions:** move slowapi security review to docs/decisions ([59e2047](https://github.com/cybnexlabs/secret-vault/commit/59e2047b6ed07feff232738fe8323445f0f74d53))
* **decisions:** remove duplicate slowapi review from backend/docs ([310a2aa](https://github.com/cybnexlabs/secret-vault/commit/310a2aad79f0aa8112c859047d99e37b80b1e34c))

## [0.12.0](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.11.0...secret-vault-v0.12.0) (2026-01-31)


### Features

* **backend:** add stats endpoint for secrets ([e02ebfc](https://github.com/cybnexlabs/secret-vault/commit/e02ebfca06d05f2be0b420a34b77c5a3df43b343))
* **backend:** improve audit logs and view table ([2bce29a](https://github.com/cybnexlabs/secret-vault/commit/2bce29a160f64dad2af90787fb8c4975f53a1141))


### Bug Fixes

* **backend:** expire in secret issue ([62f2a7b](https://github.com/cybnexlabs/secret-vault/commit/62f2a7b74f068cfa8a64392fae5c0d82b5be2ed6))
* **backend:** formatting issue ([1e9612d](https://github.com/cybnexlabs/secret-vault/commit/1e9612dc19978b2fed7c0b73c1e42ac8e81c9fb6))
* **backend:** secret filtering issue ([70800d3](https://github.com/cybnexlabs/secret-vault/commit/70800d380816c34fe7f902e22832b7e69701ed2d))
* **backend:** secret filtering issue v2 ([2b600db](https://github.com/cybnexlabs/secret-vault/commit/2b600db51015bff1b36d4346fe449f4e9eb0c7b9))
* **backend:** secret filtering issue v3 ([6a239eb](https://github.com/cybnexlabs/secret-vault/commit/6a239eb503f16458fe16ff95bd85150558c1c598))
* **frontend:** problem with expiration and rotation dates for secrets ([6d93ebe](https://github.com/cybnexlabs/secret-vault/commit/6d93ebeb7dfb62711e8f150a766edfe59f160840))


### Performance

* **frontend:** add virtual scroll to secret tab le ([31e1a8c](https://github.com/cybnexlabs/secret-vault/commit/31e1a8c8a219d4e7843a95dae3893f9f0d24f728))


### Documentation

* Add Privacy & GDPR section ([cd27ac4](https://github.com/cybnexlabs/secret-vault/commit/cd27ac40d32e6bccacf23b1743bea28922370988))
* remove 'page-layout-standart' ([905c1c2](https://github.com/cybnexlabs/secret-vault/commit/905c1c221275963a1e37106c0589b6b066e413e6))

## [0.11.0](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.10.1...secret-vault-v0.11.0) (2026-01-30)


### Features

* **backend:** add random secret generation endpoint ([d9b4ee9](https://github.com/cybnexlabs/secret-vault/commit/d9b4ee935dece9543c16e184d38e8a36987eeb42))


### Bug Fixes

* **frontend:** recent audit log issue ([63a47e6](https://github.com/cybnexlabs/secret-vault/commit/63a47e6a9639b9ecdca392fa5770024fd860599d))
* **frontend:** update user issue ([20d15c8](https://github.com/cybnexlabs/secret-vault/commit/20d15c8344ffe03fbdfad7f7b33d4eb57c86187f))


### Documentation

* add new standarts for infinity scroll, table and page layout ([b35bed1](https://github.com/cybnexlabs/secret-vault/commit/b35bed12abb104f1edd021f73cbf5e5a20d6d27b))

## [0.10.1](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.10.0...secret-vault-v0.10.1) (2026-01-29)


### Bug Fixes

* **backend:** remove check username availability ([2abbdd6](https://github.com/cybnexlabs/secret-vault/commit/2abbdd6505bc03411e7a61664a1b2b7c777cd992))
* **frontend:** remove checkAvailability maintainance ([1cb3c3c](https://github.com/cybnexlabs/secret-vault/commit/1cb3c3c4a418cab1ba2b27cb324a99b4cf32a3eb))

## [0.10.0](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.9.0...secret-vault-v0.10.0) (2026-01-29)


### Features

* **frontend:** add NIST-compliant password policy and real-time requirements UI ([51726df](https://github.com/cybnexlabs/secret-vault/commit/51726dfcb79bd096f5d6c121433b393a144b4d74))
* **frontend:** add password policy docs and dynamic requirements checker ([62d25da](https://github.com/cybnexlabs/secret-vault/commit/62d25da59e2d4bccf225b984bf4fe135a06c89bb))
* **frontend:** improve accessibility for password requirements ([ca7a9e5](https://github.com/cybnexlabs/secret-vault/commit/ca7a9e586b43b06b60c58ed1aae83df6e4826065))

## [0.9.0](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.8.0...secret-vault-v0.9.0) (2026-01-28)


### Features

* **backend:** add team stats endpoint ([6062f89](https://github.com/cybnexlabs/secret-vault/commit/6062f89a51f72a7c6510ed244eeb4da5e771a9e6))


### Bug Fixes

* **backend:** issue with alembic migrations ([fcf6771](https://github.com/cybnexlabs/secret-vault/commit/fcf67710c7549711dd2a3095e1db69727883157c))
* **backend:** remove refresh_token from body in response ([713b386](https://github.com/cybnexlabs/secret-vault/commit/713b386ef74c64b024f3ba0473b8183737a4e86a))
* **frontend:** small UI issues with auth buttons ([af7aeb2](https://github.com/cybnexlabs/secret-vault/commit/af7aeb20d7e01250710591846e4f9290bc3f6e1e))

## [0.8.0](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.7.2...secret-vault-v0.8.0) (2026-01-28)


### Features

* **backend:** add API endpoints for secret logs, versions, and rollback ([11d14c5](https://github.com/cybnexlabs/secret-vault/commit/11d14c5ac3be96128a4a1db7dd66e4c1a36de635))
* **backend:** add database schema, models, and services for secret logs and versioning ([d2f954f](https://github.com/cybnexlabs/secret-vault/commit/d2f954f5824f0c33a43303cb484c531fade58fdd))
* **frontend:** add secret versioning, logs, edit and rotate components ([7e8d53c](https://github.com/cybnexlabs/secret-vault/commit/7e8d53c091f687c12bd5555cb30dccfc1f4dcb82))


### Bug Fixes

* **backend:** ruff formatting issue ([c1dda7a](https://github.com/cybnexlabs/secret-vault/commit/c1dda7ac36d4cd77e9657c49ee24cace6d820c5e))
* **backend:** tests issues ([e95496b](https://github.com/cybnexlabs/secret-vault/commit/e95496bb109f88cf02ad9b6431c7082c8dab221e))
* merge router.py - add both secret_logs and users routers ([4d6f8ab](https://github.com/cybnexlabs/secret-vault/commit/4d6f8abb45427d53430ba5f5bf19e9b871bc9481))
* resolve linting and type errors ([34a5ffe](https://github.com/cybnexlabs/secret-vault/commit/34a5ffe04f7a805289ea0c2ef053215b599ff85e))
* resolve merge conflict - include both secret_logs and users routers ([20456f8](https://github.com/cybnexlabs/secret-vault/commit/20456f89d760617e9804ebf1f2035f7bb755688a))


### Documentation

* add comprehensive implementation summary and security scan results ([aa54250](https://github.com/cybnexlabs/secret-vault/commit/aa542506d05025dcd45469f5959da6c6710cfeb7))
* add enhancement team crud plan ([caeba76](https://github.com/cybnexlabs/secret-vault/commit/caeba7686769da29b433e3341b839b87eba17f47))
* add enhancement user crud plan ([5bbd76b](https://github.com/cybnexlabs/secret-vault/commit/5bbd76b09b849ef627b08c0b6e5df5a2742243b7))

## [0.7.2](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.7.1...secret-vault-v0.7.2) (2026-01-28)


### Bug Fixes

* backend tests ([039a3e2](https://github.com/cybnexlabs/secret-vault/commit/039a3e2615cae0974fa35889f71909172fa1c1a2))
* **backend:** change formatting ([0c9346c](https://github.com/cybnexlabs/secret-vault/commit/0c9346c2dc9b939e2a5f6ebefca9239ad59e7518))
* **backend:** formatting issue ([6b8bb93](https://github.com/cybnexlabs/secret-vault/commit/6b8bb93344177c9268ee366392734161cb2aa39a))
* **backend:** rebase tests fixes from copilot ([940f9ce](https://github.com/cybnexlabs/secret-vault/commit/940f9ce26a22cf94b323bf8be009606b06fd54b6))
* remove .env.test from root .gitignore ([8d4d794](https://github.com/cybnexlabs/secret-vault/commit/8d4d794ee0473a1323a1788398be4ec02d0e87f1))
* remove redundant github workflow ([6dbf875](https://github.com/cybnexlabs/secret-vault/commit/6dbf8758228f3c40785f941e8b02fa70fd4275e4))

## [0.7.1](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.7.0...secret-vault-v0.7.1) (2026-01-28)


### Bug Fixes

* **backend:** add auth rate limitting and fix another issues ([4404959](https://github.com/cybnexlabs/secret-vault/commit/44049592b6d251b9b1f9e633062b08dfc55e76f3))
* **frontend:** fix misconfiguration in auth config ([8a7eff5](https://github.com/cybnexlabs/secret-vault/commit/8a7eff5097d36d41def17b3a9e530c23027e5e19))

## [0.7.0](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.6.4...secret-vault-v0.7.0) (2026-01-28)


### Features

* **backend:** Add OAuth authorize endpoint and CSRF state validation ([f6e53a0](https://github.com/cybnexlabs/secret-vault/commit/f6e53a073c7ffa40e35b144d4e20b091488d35df))
* **frontend:** Add GitHub OAuth callback page and error handling ([2d3e684](https://github.com/cybnexlabs/secret-vault/commit/2d3e684cf305cbca7f6fa1b7935ace455b457bae))


### Bug Fixes

* Address code review feedback - prevent infinite loop and add cleanup ([7077021](https://github.com/cybnexlabs/secret-vault/commit/7077021d01166ef356100724a6f07520f9b11fe4))
* **backend:** Use timezone-aware datetime to avoid deprecation warning ([59697b6](https://github.com/cybnexlabs/secret-vault/commit/59697b6cdca88673a7f6eb5b2f7975807ab76c9b))

## [0.6.4](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.6.3...secret-vault-v0.6.4) (2026-01-27)


### Bug Fixes

* **frontend:** resolve merge with signup flow ([3c7b712](https://github.com/cybnexlabs/secret-vault/commit/3c7b71224629a864d5a70d7eedd314c1da8f3a36))

## [0.6.3](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.6.2...secret-vault-v0.6.3) (2026-01-27)


### Bug Fixes

* **frontend:** remove unused password length constant variables ([df52fee](https://github.com/cybnexlabs/secret-vault/commit/df52feea3f5a05d0641b7b7c98a696b5f97020de))

## [0.6.2](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.6.1...secret-vault-v0.6.2) (2026-01-26)


### Refactoring

* **frontend:** add react-hook-form + zod validation for forms ([9545501](https://github.com/cybnexlabs/secret-vault/commit/9545501ff8061fc5638999268060a6972a237a01))


### Documentation

* add 'react-hook-form-standarts' to decisions ([1f0a560](https://github.com/cybnexlabs/secret-vault/commit/1f0a560a85ea20cc09e9d8c0deac85816eb6dbbd))
* update best practices in react-hook-form-standarts.md ([9f321f4](https://github.com/cybnexlabs/secret-vault/commit/9f321f43ff8a2c6232fc0b3541ffd06ef3ee0e97))

## [0.6.1](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.6.0...secret-vault-v0.6.1) (2026-01-26)


### Bug Fixes

* **frontend:** use permission typescript type error ([d9b7d83](https://github.com/cybnexlabs/secret-vault/commit/d9b7d83d2b7b2155d2845f347913cfe5d6bdf4a3))

## [0.6.0](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.5.0...secret-vault-v0.6.0) (2026-01-26)


### Features

* **frontend:** add landing page ([a945fba](https://github.com/cybnexlabs/secret-vault/commit/a945fbad5b86df7fad4467f10ce95d0592fbbd25))

## [0.5.0](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.4.1...secret-vault-v0.5.0) (2026-01-26)


### Features

* **frontend:** add integration tests for schemas (20% page coverage) ([b697619](https://github.com/cybnexlabs/secret-vault/commit/b697619a939e388331069c33891679e881e93906))
* **frontend:** add Jest testing framework with comprehensive unit tests ([5de3c0d](https://github.com/cybnexlabs/secret-vault/commit/5de3c0d138cc17ca2b03866c2454f82d6394ee75))
* **frontend:** add Jest unit and integration testing with 96% coverage ([8c70e8f](https://github.com/cybnexlabs/secret-vault/commit/8c70e8f6e26e3ba71017f937f30c5a2b450798b7))
* **frontend:** address code review feedback and fix date-fns import ([5cec270](https://github.com/cybnexlabs/secret-vault/commit/5cec270a206625f923801da17d8c66ae1661dc9c))
* **frontend:** fix linting and type-check issues for Jest tests ([edb6c07](https://github.com/cybnexlabs/secret-vault/commit/edb6c0789926e02908fb11578ccff6f048fd6f4c))
* **frontend:** fix zod module import in Jest configuration ([a601d7b](https://github.com/cybnexlabs/secret-vault/commit/a601d7b18ae0eec6d3f996467e128a2e4c8bdf6c))
* **frontend:** format test files with Prettier ([d5db98f](https://github.com/cybnexlabs/secret-vault/commit/d5db98fcc98eae6c97a64dd6bad31ca6a496b5c1))


### Bug Fixes

* **frontend:** fix minor issue with coverage ([3f37530](https://github.com/cybnexlabs/secret-vault/commit/3f37530bc2c5632d4c78fc7ccfef127e533ae2ec))

## [0.4.1](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.4.0...secret-vault-v0.4.1) (2026-01-26)


### Documentation

* create security auth checklist ([95204b5](https://github.com/cybnexlabs/secret-vault/commit/95204b5504d236d841006ccf2de3501d35a5c6ce))

## [0.4.0](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.3.1...secret-vault-v0.4.0) (2026-01-26)


### Features

* **frontend:** backend integration ([c1d6958](https://github.com/cybnexlabs/secret-vault/commit/c1d6958d784bd22b709f99735ae4d7893bc3f26a))


### Bug Fixes

* **backend:** only set HSTS header on HTTPS requests ([6b1f5e4](https://github.com/cybnexlabs/secret-vault/commit/6b1f5e46ae3d86bd7a55033b8b2aa9ca6afd8c5c))
* **backend:** only set HSTS header on HTTPS requests ([81ab28f](https://github.com/cybnexlabs/secret-vault/commit/81ab28fd62b0c18813c92cd50badbdbd28be4bbb))
* **backend:** remove refresh_token from register endpoint JSON response ([3dde8f4](https://github.com/cybnexlabs/secret-vault/commit/3dde8f4e962cf48f563e23fe264f58a18afdf420))
* **backend:** remove refresh_token from RegisterResponse JSON body ([c7b65d6](https://github.com/cybnexlabs/secret-vault/commit/c7b65d6bde467cae2186ba6c1190a0e72317a3df))
* **frontend:** change github auth0 api endpoint ([da4d465](https://github.com/cybnexlabs/secret-vault/commit/da4d465670ada6ab14b89e80165b2020162427dc))
* **frontend:** change github auth0 api endpoint ([e5640d0](https://github.com/cybnexlabs/secret-vault/commit/e5640d0bd9cc1cc44f8c9b43c547f7f744b129bd))
* **frontend:** include /api/v1 prefix in VITE_API_BASE_URL ([22a0e4f](https://github.com/cybnexlabs/secret-vault/commit/22a0e4f287369e2ed81b34a30658643c765d6bce))
* **frontend:** remove refresh token from frontend ([4578b02](https://github.com/cybnexlabs/secret-vault/commit/4578b02a1d0949a0d34fa35a29a6a0c829d697f3))
* update frontend/nginx.conf ([ad08636](https://github.com/cybnexlabs/secret-vault/commit/ad08636c7bdaa9e814cc2a766ec6c2671b28ebef))


### Documentation

* add 'backend integration' implementation plan ([4cf4893](https://github.com/cybnexlabs/secret-vault/commit/4cf4893bb775f08b93633d9cf02ea7043eaa23fc))
* fill content in 'backend integration' implementation plan ([145255a](https://github.com/cybnexlabs/secret-vault/commit/145255a68824251f54d7976c10e3de8d743658a3))
* update info in 25 issue regarding refresh flow ([a99bb7d](https://github.com/cybnexlabs/secret-vault/commit/a99bb7d6a9be973f07a958d91a1a8b806d082836))

## [0.3.1](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.3.0...secret-vault-v0.3.1) (2026-01-26)


### Bug Fixes

* **frontend:** change file naming to kebab-case ([3df69be](https://github.com/cybnexlabs/secret-vault/commit/3df69be319bec9977937de7bc2b23363adcb88b8))

## [0.3.0](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.2.0...secret-vault-v0.3.0) (2026-01-25)


### Features

* **frontend:** add core web app ([e7658d1](https://github.com/cybnexlabs/secret-vault/commit/e7658d114ef0af7ef2e385e01e41abec6f8b637a))
* **frontend:** implement core web dashboard pages ([d2e3e87](https://github.com/cybnexlabs/secret-vault/commit/d2e3e87fe10752991d0ed2534d2420d00306a901))


### Bug Fixes

* change application name from SecureVault to SecretVault in login page ([3e82ccf](https://github.com/cybnexlabs/secret-vault/commit/3e82ccf898cc82f301515ae900f6f55a4aeb575d))

## [0.2.0](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.1.2...secret-vault-v0.2.0) (2026-01-22)


### Features

* **backend:** add email/password auth ([119552b](https://github.com/cybnexlabs/secret-vault/commit/119552bc081b70ef45711945f3ede6c6360eba11))
* **backend:** add email/password auth ([7ef52a2](https://github.com/cybnexlabs/secret-vault/commit/7ef52a2317d679c732e5d1a866824e22ed213f9c))


### Documentation

* add email/auth plan and checklist for 1 phase ([f076405](https://github.com/cybnexlabs/secret-vault/commit/f0764050af57fba36ac51874327f84d19ef8a673))

## [0.1.2](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.1.1...secret-vault-v0.1.2) (2026-01-17)


### Documentation

* add implementation plan for local dev setup ([b736bd7](https://github.com/cybnexlabs/secret-vault/commit/b736bd734dfa782aedef9ad0a349e7b597cf0ae2))

## [0.1.1](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.1.0...secret-vault-v0.1.1) (2026-01-17)


### Documentation

* remove issues and stars statistics from README.md ([3aecd47](https://github.com/cybnexlabs/secret-vault/commit/3aecd47b57e25d263c2c897497de68c482f3c51d))

## [0.1.0](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.0.8...secret-vault-v0.1.0) (2026-01-17)


### Features

* **frontend:** add react + typescript frontend boilerplate and setup versioning ([2f98429](https://github.com/cybnexlabs/secret-vault/commit/2f98429cc374b3f1a4395c2ea2f9470bf4fc94ee))
* **frontend:** add react + typescript frontend boilerplate and setup versioning ([ea1aa13](https://github.com/cybnexlabs/secret-vault/commit/ea1aa133d14288fdf32d806b313bff0b7c7ea5f7))

## [0.0.8](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.0.7...secret-vault-v0.0.8) (2026-01-14)


### Features

* **backend:** add FastAPI boilerplate with auth, secrets, and teams API ([e74fd0a](https://github.com/cybnexlabs/secret-vault/commit/e74fd0a494bd5f54688ffa8a52d608715e88ba18))
* **backend:** add FastAPI boilerplate with auth, secrets, and teams API ([3a7cc14](https://github.com/cybnexlabs/secret-vault/commit/3a7cc14ae7b686fdf90b6c87fd27ca56eec69a1d))

## [0.0.7](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.0.6...secret-vault-v0.0.7) (2026-01-14)


### Documentation

* update branch rules in CONTRIBUTING.md ([16c451f](https://github.com/cybnexlabs/secret-vault/commit/16c451f1c09671dfe92134469feba8ceecb3d554))

## [0.0.6](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.0.5...secret-vault-v0.0.6) (2026-01-14)


### Documentation

* add SUPPORTED_SECRETS.md doc and update rest documentation ([13fcb63](https://github.com/cybnexlabs/secret-vault/commit/13fcb63c283382f0139687fcdb4d49718ea12542))

## [0.0.5](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.0.4...secret-vault-v0.0.5) (2026-01-14)


### Documentation

* update 'assignees' field in ISSUE_TEMPLATE ([0b29f35](https://github.com/cybnexlabs/secret-vault/commit/0b29f355f7499ce1eec8b1610a21ec0dd7e4ff11))

## [0.0.4](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.0.3...secret-vault-v0.0.4) (2026-01-14)


### Documentation

* simplify CONTRIBUTING.md flow ([63f12a3](https://github.com/cybnexlabs/secret-vault/commit/63f12a31927a08da61f875fe3f46ba01d2d03192))

## [0.0.3](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.0.2...secret-vault-v0.0.3) (2026-01-14)


### Documentation

* add proprietary license and update SECURITY.md ([45f45da](https://github.com/cybnexlabs/secret-vault/commit/45f45daf01b0b0cf1e06a8fc21c654a1c022c212))

## [0.0.2](https://github.com/cybnexlabs/secret-vault/compare/secret-vault-v0.0.1...secret-vault-v0.0.2) (2026-01-14)


### Documentation

* add basic docs.md files to project ([be695d9](https://github.com/cybnexlabs/secret-vault/commit/be695d9eca43dfe6e14f14eeb87b47891877f1ca))
* align documentation architecture and add release-please ([26dbe72](https://github.com/cybnexlabs/secret-vault/commit/26dbe72dbfa7e7bfb3ff8dfc074cf45517330f62))
* update conventional commits ([901ac30](https://github.com/cybnexlabs/secret-vault/commit/901ac30462e44c277faeed4e487497bcdec38789))

## [**0.0.1**] - 2026-01-14

### Added

* The basic project structure from **[josee9988/project-template](https://github.com/Josee9988/project-template)**.
