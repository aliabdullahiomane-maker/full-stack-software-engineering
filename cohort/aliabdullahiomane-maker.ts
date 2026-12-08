interface CohortMember {
  name: string;
  location: string;
  goals: string[];
  githubUrl?: string;
}

const member: CohortMember = {
  name: "Ali Abdullahi",
  location: "Nairobi, Kenya",
  goals: [
    "Build full-stack web applications",
    "Strengthen TypeScript and React skills",
    "Ship production-ready software"
  ],
  githubUrl: "https://github.com/aliabdullahiomane-maker"
};

function introduce(member: CohortMember): string {
  return `Hi, I'm ${member.name} from ${member.location}. My goals are to ${member.goals.join(", ")}.`;
}

console.log(introduce(member));