import React from 'react'
import { Button, styled } from 'src/components/ui/muiBridge'

export const CustomButton = styled(Button)(({ theme }) => ({
    textTransform: "capitalize",
    fontWeight: "600",
    borderRadius: "0px",
}));

export default function Common() {
    return (
        <div>

        </div>
    )
}

