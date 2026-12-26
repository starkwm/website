---
title: "Blood Ports"
description: "Experimental ports of Stark's macOS daemons and shared system libraries written in pure Blood (stark-blood, skbd-blood, sbar-blood, stags-blood, sborders-blood)."
url: "/blood/"
layout: "blood"
bloodVersion: "0.0.22"
---

Each repository targets Apple silicon Macs and builds with the same workflow once [Blood](https://blood-lang.org) `0.0.22` is installed:

```sh
git clone https://github.com/starkwm/<repo>.git
cd <repo>
blood pkg fetch
make test
make build
```

The built binaries read the same configuration files and control sockets as their Swift counterparts (`skbd`, `sbar`, `stags`, `sborders`), so only one of the Swift or Blood daemons can own a given socket or lock file at a time.
