import sys

with open('src/app/tests/paper/[id]/start/test-interface.tsx', 'r') as f:
    content = f.read()

# Modify handleSubmit to always show confirmation dialog
old_handle_submit = """  const handleSubmit = useCallback(async () => {
    if (isSubmittingRef.current) return;

    // If guest, show auth modal instead of submitting directly
    if (!userId) {
      const timeTaken = test.duration * 60 - timeLeftRef.current;
      setPendingResults({ answers: { ...answersRef.current }, timeTaken });
      setIsAuthModalOpen(true);
      return;
    }

    setIsConfirmDialogOpen(true);
  }, [userId, test.id, test.duration, handleFinalSubmit]);"""

new_handle_submit = """  const handleSubmit = useCallback(async () => {
    if (isSubmittingRef.current) return;
    setIsConfirmDialogOpen(true);
  }, []);"""

content = content.replace(old_handle_submit, new_handle_submit)

# Add onConfirmSubmit
handle_final_submit_decl = "  const handleFinalSubmit = useCallback(async (currentUserId: string) => {"
on_confirm_submit = """  const onConfirmSubmit = useCallback(() => {
    setIsConfirmDialogOpen(false);
    if (!userId) {
      const timeTaken = test.duration * 60 - timeLeftRef.current;
      setPendingResults({ answers: { ...answersRef.current }, timeTaken });
      setIsAuthModalOpen(true);
    } else {
      handleFinalSubmit(userId);
    }
  }, [userId, test.duration, handleFinalSubmit]);

"""
content = content.replace(handle_final_submit_decl, on_confirm_submit + handle_final_submit_decl)

# Update AlertDialogAction onClick
content = content.replace('onClick={() => handleFinalSubmit(userId || "guest")}', 'onClick={onConfirmSubmit}')

with open('src/app/tests/paper/[id]/start/test-interface.tsx', 'w') as f:
    f.write(content)
