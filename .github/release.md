
## Which file

| | |
|---|---|
| Linux | `linux-x86_64`, for processors with AVX2 and BMI2 (most Intel since 2013 and AMD since 2017), on Ubuntu 22.04, Debian 12 or newer |
| macOS | `macos-arm64`, for Apple silicon |

Unpack it and add `hemorook` as a UCI engine in any chess program. On a Mac, first run `xattr -d com.apple.quarantine hemorook`:
the file is not signed by a registered developer. `SHA256SUMS` lets you check the download.

You can also [play against it in the browser](https://hemorook.com), without installing anything.
