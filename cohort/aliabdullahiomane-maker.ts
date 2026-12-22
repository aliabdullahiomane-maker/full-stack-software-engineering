interface CohortMember {
  name: string;
  location: string;
  goals: string[];
  githubUrl?: string;
}

const me: CohortMember = {
  name: "Ali Abdullahi Omane",
  location: "Nairobi, Kenya",
  goals: [
    "become a full stack developer",
    "master it",
    "teach others too",
  ],
  githubUrl: "https://github.com/aliabdullahiomane-maker",
};

function introduce(member: CohortMember): string {
  return `Hi, I'm ${member.name} from ${member.location}, and my goal is to ${member.goals[0]}.`;
}

console.log(introduce(me));
