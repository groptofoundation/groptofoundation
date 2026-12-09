import { ContentText } from "@/components/WebsiteContent";
import { prisma } from "@/lib/prisma";
import PublicLayout from "@/components/PublicLayout";
import { Linkedin, Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const teamMembers = await prisma.teamMember.findMany({
    where: { isApproved: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-3xl mx-auto">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-600">
              <ContentText field="team.the-people-behind-the-mission" fallback={"The People Behind the Mission"} />
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 mt-2">
              <ContentText field="team.leadership-trustees" fallback={"Leadership & Trustees"} />
            </h1>
            <p className="mt-3 text-base text-gray-600">
              <ContentText field="team.meet-our-board-members-programme-heads" fallback={"Meet our board members, programme heads, and finance custodians steering Gropto Foundation with unwavering governance and field dedication."} />
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {teamMembers.map((member) => (
              <div
                key={member.id}
                id={`member-${member.id}`}
                className="scroll-mt-24 bg-white rounded-3xl overflow-hidden border border-gray-200/90 shadow-sm p-6 text-center flex flex-col items-center justify-between"
              >
                <div>
                  <div className="mx-auto mb-4 grid h-28 w-28 place-items-center overflow-hidden rounded-full border-4 border-brand-50 bg-brand-50 text-brand-600 shadow-md">
                    {member.photoUrl ? (
                      <img src={member.photoUrl} alt={member.name} className="h-full w-full object-cover" />
                    ) : (
                      <Users className="h-10 w-10" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="font-extrabold text-lg text-gray-900">{member.name}</h3>
                  <div className="text-xs font-bold text-brand-600 mt-1">
                    {member.designation}
                  </div>
                  <p className="mt-3 text-xs text-gray-600 leading-relaxed">
                    {member.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

