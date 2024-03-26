# Fetch the remote references and prune the deleted ones
git fetch --prune

# Delete local branches that have been pruned on the remote
git branch -vv | Select-String -Pattern "origin/.*: gone]" | ForEach-Object { $_.ToString().Trim().Split(" ")[0] } | ForEach-Object { git branch -d $_ }
