import type { Route } from "./+types/management-users";
import "../styles/management-users.css";
import BasicNav from "../components/navbars/navbar/BasicNav";
import NavLine from "~/components/navbars/navLine/navLine";
import ResetButton from "~/components/Buttons/ResetButton/ResetButton";
import BaseCard from "~/components/Card/UserCard/UserCard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Management Users - TagRun" },
    { name: "description", content: "Admin Management Users" },
  ];
}

export default function ManagementUsers() {
  return (
    <div>
      <div className="scroll-container">
        <h3 className="title-page">Beheer</h3>
        <NavLine />
        <div className="rest-title-bar">
          <h5 className="Mid-Title">Spelers beheren</h5>
          <ResetButton />
        </div>
        <div className="users-container">
          <BaseCard Name="Jordy B" Band="1" IconAvatar={<img src="../images/avatars/avatar7-JordyB.jpg" alt="User" className="Avatar" />} />
          <BaseCard Name="Tim V" Band="2" IconAvatar={<img src="../images/avatars/avatar6-TimV.jpg" alt="User" className="Avatar" />} />
          <BaseCard Name="Emma W" Band="3" IconAvatar={<img src="../images/avatars/avatar1-EmmaW.jpg" alt="User" className="Avatar" />} />
          <BaseCard Name="Sophie B" Band="4" IconAvatar={<img src="../images/avatars/avatar4-SophieB.jpg" alt="User" className="Avatar" />} />
          <BaseCard Name="Jan K" Band="5" IconAvatar={<img src="../images/avatars/avatar2-JanK.jpg" alt="User" className="Avatar" />} />
          <BaseCard Name="Noah S" Band="6" IconAvatar={<img src="../images/avatars/avatar3-NoahS.jpg" alt="User" className="Avatar" />} />
          <BaseCard Name="Jude E" Band="7" IconAvatar={<img src="../images/avatars/avatar9-JudeE(1).jpg" alt="User" className="Avatar" />} />
          <BaseCard Name="Harry B" Band="8" IconAvatar={<img src="../images/avatars/avatar8-HarryB.jpg" alt="User" className="Avatar" />} />
        </div>
      </div>
      <BasicNav />
    </div>
  );
}
