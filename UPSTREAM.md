# Upstream intake workflow

Pull does not mean merge everything. Review a named source revision and select the capabilities that belong here. Start with the official owner repos: [Raphaël](https://github.com/NCNBOUWER/Raphael), [LightSpeed](https://github.com/NCNBOUWER/LightSpeed), and [Platform.CCC](https://github.com/NCNBOUWER/Platform.CCC). Platform.CCC stays separate; its application contracts do not become universal CGX semantics.

For each candidate, record: upstream repository and immutable commit, path, original-byte SHA-256, rights status, target facet, typed schema, expected behavior, and an acceptance test. Keep the source read-only. Convert eligible values into typed Five-Trit; different language views may serialize differently but must recover the same typed value. If byte identity matters, verify the original separately through the Binary Door. Only publish reviewed code and fixtures. An empty binding is more accurate than a label claiming that a workflow runs.

Ordering follows the existing S register, not the order files were found. Prior book analyses inform the guide's structure (foundations, explicit definitions, then worked applications); they are not runtime dependencies and private notes are not copied into this public repository.
