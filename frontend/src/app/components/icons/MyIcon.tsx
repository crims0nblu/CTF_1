import icon from "@/assets/icons/my-icon.svg";

export default function MyIcon(props: any) {
  return <img src={icon} className={props.className} alt="icon" />;
}