import type { Prisma } from "@prisma/client";

export const verifiedDonationFilter: Prisma.DonationWhereInput = {
  status: "SUCCESSFUL",
  OR: [
    { gatewayPaymentId: null },
    { gatewayPaymentId: { isSet: false } },
    { gatewayPaymentId: { not: { startsWith: "pay_sim_" } } },
  ],
};
