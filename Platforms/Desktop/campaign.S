.section .rodata.campaign,"a",@progbits
.balign 16
.globl campaign_start, campaign_end
.hidden campaign_start, campaign_end
campaign_start:
.incbin "campaign.bin"
campaign_end:
.section .note.GNU-stack,"",@progbits
