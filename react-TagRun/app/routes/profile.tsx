
import UserHeaderBar from "~/components/header/UserHeaderBar/UserHeaderBar";
import PersonalCardRun from "~/components/Card/PersonalCardRun/PersonalCardRun";

import avatar1EmmaW from '../images/avatars/avatar1-EmmaW.jpg';


import type { Route } from "./+types/profile";
import { Link } from "react-router";
import "../styles/profile.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Profile - TagRun" },
    { name: "description", content: "TagRun Profile" },
  ];
}

export default function Profile() {
  return (
    <div className="profile-container">
      <UserHeaderBar text="Profiel" avatar={<img src={avatar1EmmaW} alt="Avatar1" className="Avatar" />} />
      <h5 className="Mid-Title">Laatste Prestatie</h5>
      <PersonalCardRun Text="Laatste run - Custom Run" TotalTime="06:25.795" Date="12 juni 2024" TimeChechpoint1="4:32.123" TimeChechpoint2="5:10.258" TimeChechpoint3="4:45.956" TimeChechpoint4="5:00.748" TimeChechpoint5="4:49.335" />
      <h5 className="Mid-Title">Vorige Prestatie</h5>
    </div>
  );
}
