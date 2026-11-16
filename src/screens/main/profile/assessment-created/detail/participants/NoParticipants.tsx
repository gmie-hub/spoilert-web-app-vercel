import Image from "next/image";

import EmptyImage from "@spt/assets/icons/Empty Image.svg";
import AddMethodCard from "@spt/screens/main/assessmentPortal/AddMethodCard";
import {
  FileUploadIcon,
  PlusCircleIcon,
} from "@spt/screens/main/assessmentPortal/icons";

interface NoParticipantsProps {
  onAddManually: () => void;
  onUpload: () => void;
}

// A private assessment nobody has been added to yet: it says so, and offers the
// two ways of adding people.
const NoParticipants = ({ onAddManually, onUpload }: NoParticipantsProps) => (
  <div className="flex flex-col items-center px-2 pb-10 pt-10 text-center">
    <Image
      src={EmptyImage}
      alt=""
      width={133}
      height={158}
      unoptimized
      aria-hidden="true"
    />

    <h2 className="mt-5 text-xl font-semibold text-black">
      No Participant Added Yet
    </h2>
    <p className="mt-2 text-base leading-6 text-gray">
      Only the participants added will have access to your assessment
    </p>

    <h3 className="mt-6 text-base font-semibold text-black">
      How would you like to add participants?
    </h3>

    <div className="mt-4 flex w-full max-w-[735px] flex-col gap-4 text-left">
      <AddMethodCard
        icon={PlusCircleIcon}
        title="Add Manually"
        description="Enter participants name one at a time"
        onClick={onAddManually}
      />
      <AddMethodCard
        icon={FileUploadIcon}
        title="Upload CSV or Excel File"
        description="Add multiple participants using a spreadsheet."
        onClick={onUpload}
      />
    </div>
  </div>
);

export default NoParticipants;
