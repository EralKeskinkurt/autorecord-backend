export const userSelectObj = {
   id: true,
   name: true,
   email: true,
   birthdate: true,
   phone: true,
   avatarUrl: true,
   avatarKey: true,
   memberships: {
      select: {
         id: true,
         role: true,
         company: {
            select: {
               id: true,
               name: true,
               slug: true,
               subscription: {
                  select: {
                     id: true,
                     status: true,
                     currentPeriodEnd: true,
                     cancelAtPeriodEnd: true,
                     plan: {
                        select: {
                           id: true,
                           name: true,
                           price: true,
                           interval: true,
                           maxUsers: true,
                           canExport: true,
                           canEInvoice: true,
                           canMultiCurrency: true,
                           canAdvancedReports: true,
                           canUseAPI: true,
                           canMultiCompany: true,
                        },
                     },
                  },
               },
            },
         },
      },
   },
};
