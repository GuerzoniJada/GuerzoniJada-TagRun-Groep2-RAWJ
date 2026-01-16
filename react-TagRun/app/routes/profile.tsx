import UserHeaderBar from '~/components/header/UserHeaderBar/UserHeaderBar';
import PersonalCardRun from '~/components/Card/UserProfileRuns/PersonalCardRun/PersonalCardRun';
import PastRunCard from '~/components/Card/UserProfileRuns/PastCardRun/PastCardRun';

import avatar1EmmaW from '../images/avatars/avatar1-EmmaW.jpg';

import type { Route } from './+types/profile';
import { Link } from 'react-router';
import '../styles/profile.css';

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Profile - TagRun' }, { name: 'description', content: 'TagRun Profile' }];
}

export default function Profile() {
  return (
    <div className="profile-container">
      <UserHeaderBar text="Profiel" avatar={<img src={avatar1EmmaW} alt="Avatar1" className="Avatar" />} />
      <h5 className="Mid-Title">Laatste Prestatie</h5>
      <PersonalCardRun Text="Laatste run - Custom Run" TotalTime="06:25.795" Date="12 juni 2024" TimeChechpoint1="4:32.123" TimeChechpoint2="5:10.258" TimeChechpoint3="4:45.956" TimeChechpoint4="5:00.748" TimeChechpoint5="4:49.335" />
      <h5 className="Mid-Title">Vorige Prestatie</h5>
      <PastRunCard
        Date="10 juni 2024"
        Time="06:45"
        ChecpointAmount={5}
        bestClassName="best"
        Text="Run - Custom Run"
        TotalTime="06:45.000"
        TimeChechpoint1="4:32.123"
        TimeChechpoint2="5:10.258"
        TimeChechpoint3="4:45.956"
        TimeChechpoint4="5:00.748"
        TimeChechpoint5="4:49.335"
      />
      <PastRunCard
        Date="08 juni 2024"
        Time="07:10"
        ChecpointAmount={5}
        Text="Run - Custom Run"
        TotalTime="07:10.000"
        TimeChechpoint1="4:40.000"
        TimeChechpoint2="5:20.000"
        TimeChechpoint3="4:50.000"
        TimeChechpoint4="5:10.000"
        TimeChechpoint5="5:00.000"
      />
    </div>
  );
}
