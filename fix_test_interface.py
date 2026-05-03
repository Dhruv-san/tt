import sys

with open('src/app/tests/paper/[id]/start/test-interface.tsx', 'r') as f:
    lines = f.readlines()

# Let's find all occurrences of AlertDialog blocks and keep only the last one
blocks = []
in_block = False
start_idx = -1

for i, line in enumerate(lines):
    if '<AlertDialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>' in line:
        in_block = True
        start_idx = i
    elif '</AlertDialog>' in line and in_block:
        blocks.append((start_idx, i))
        in_block = False

if len(blocks) > 1:
    # Remove all but the last block, starting from the last one to preserve indices if we were deleting multiple
    # but here let's just do it carefully.
    # Actually, let's just keep the very last one and remove others.
    last_block = blocks[-1]
    other_blocks = blocks[:-1]

    # Sort other_blocks in reverse to delete from bottom up
    for start, end in reversed(other_blocks):
        del lines[start:end+1]

with open('src/app/tests/paper/[id]/start/test-interface.tsx', 'w') as f:
    f.writelines(lines)
