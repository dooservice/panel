# Contributing to the Dooservice panel

## Before you start

- **Pull requests from outside contributors are not accepted for now.** Only maintainers
  push to this repository, and every change to `main` goes through them.
- **When contributions open**, every contributor signs the
  [Contributor License Agreement](CLA.md) before a pull request is reviewed. A pull request
  from someone who has not signed it is closed without review.
- **Bugs and ideas**: write to <support@dooservice.sh> with the version, what you did, what
  you expected and what happened, and the browser's console output if there is any.
- **Vulnerabilities**: see [SECURITY.md](SECURITY.md).

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md).
Please report unacceptable behavior to <support@dooservice.sh>.

## Getting started

You need Node.js 24 and pnpm (the version in `package.json`'s `packageManager`).

```sh
git clone --recurse-submodules https://github.com/dooservice/panel.git dooservice-panel
cd dooservice-panel
pnpm install
cp public/config.example.json public/config.json
pnpm start
```

## Checks

```sh
pnpm run check    # types, lint (no warnings), translation keys and the production build
pnpm test         # Vitest
```

CI runs `pnpm check` on every push and pull request.

## Submitting changes

1. Create a branch from `main`.
2. Follow the rules in the [README](README.md#rules).
3. Run `pnpm run check`.
4. Commit using [Conventional Commits](https://www.conventionalcommits.org/), one logical
   change per commit: `feat: ...`, `fix: ...`, `refactor: ...`, `docs: ...`, `chore: ...`.
5. Texts a person reads go to the [locales](https://github.com/dooservice/locales)
   repository, in its six languages, not into this one.

## License

By contributing, you agree that your contributions are licensed under the
[GNU Affero General Public License v3.0 or later](LICENSE), as described in the [CLA](CLA.md).
