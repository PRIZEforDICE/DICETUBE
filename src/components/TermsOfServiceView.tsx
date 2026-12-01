import React from 'react';
import {
  ShieldCheck,
  ArrowLeft,
  ExternalLink,
  Copyright,
  PlayCircle,
  Lock,
  Ban,
  RefreshCw,
  Globe,
} from 'lucide-react';
import { DICE_YOUTUBE_CHANNEL_ID, DICE_YOUTUBE_HANDLE } from '../data/mockCatalog';

interface TermsOfServiceViewProps {
  onBackHome: () => void;
}

const SECTIONS: {
  number: string;
  title: string;
  icon: React.ReactNode;
  points: string[];
}[] = [
  {
    number: '1',
    title: 'ขอบเขตและวัตถุประสงค์ของเว็บไซต์ DICETUBE',
    icon: <ShieldCheck className="w-5 h-5 text-[#FF0033]" />,
    points: [
      `DICETUBE เป็นเว็บศูนย์รวมสื่อและระบบค้นหาวิดีโอที่ซิงค์ข้อมูลจากช่อง YouTube ทางการของศิลปินวง DICE (${DICE_YOUTUBE_HANDLE}) เพียงช่องเดียว ครอบคลุมตั้งแต่วิดีโอเดบิวต์ Shorts ไลฟ์สด Vlog และ Documentary จนถึงปัจจุบัน`,
      'เว็บไซต์นี้จัดทำขึ้นเพื่อให้แฟนคลับและผู้สนใจสามารถค้นหา คัดกรองตามแนวคลิป ยุคสมัย และติดตามผลงานของวง DICE ได้สะดวกและเป็นระเบียบมากยิ่งขึ้น โดยไม่คิดค่าบริการใด ๆ',
    ],
  },
  {
    number: '2',
    title: 'ลิขสิทธิ์และกรรมสิทธิ์ในเนื้อหา',
    icon: <Copyright className="w-5 h-5 text-[#FF0033]" />,
    points: [
      'วิดีโอ เสียง เพลง ภาพปก คลิปสั้น ชื่อผลงาน และเครื่องหมายการค้าที่ปรากฏบนเว็บไซต์ล้วนเป็นกรรมสิทธิ์ของ DICE, SONRAY MUSIC และเจ้าของสิทธิ์ที่เกี่ยวข้องทั้งหมด',
      'DICETUBE ไม่ได้ดาวน์โหลด ทำซ้ำ แก้ไข หรือโฮสต์ไฟล์วิดีโอไว้บนเซิร์ฟเวอร์ของตนเอง เนื้อหาทั้งหมดถูกแสดงผลผ่านระบบเล่นวิดีโอฝังตัวมาตรฐานของ YouTube (YouTube Official IFrame Embed) โดยตรง',
    ],
  },
  {
    number: '3',
    title: 'การนับยอดรับชมและการสนับสนุนศิลปินอย่างเป็นทางการ',
    icon: <PlayCircle className="w-5 h-5 text-[#FF0033]" />,
    points: [
      `ทุกการรับชมวิดีโอผ่านหน้าเว็บ DICETUBE เป็นการเล่นจากต้นฉบับ YouTube โดยตรง เพื่อให้ยอดรับชม (Views) และชั่วโมงการรับชม (Watch Time) ส่งตรงถึงช่อง ${DICE_YOUTUBE_HANDLE} ตามเกณฑ์ของ YouTube`,
      'ปุ่มติดตาม (Subscribe), กดถูกใจ และช่องทางแสดงความคิดเห็นจริงบน YouTube จะนำท่านไปยังหน้าเว็บหรือแอป YouTube ทางการโดยตรง ไม่มีการเก็บข้อมูลบัญชี YouTube ของท่านผ่านเว็บไซต์นี้',
    ],
  },
  {
    number: '4',
    title: 'ขอบเขตการใช้งานที่อนุญาตและข้อห้าม',
    icon: <Ban className="w-5 h-5 text-[#FF0033]" />,
    points: [
      'ผู้ใช้งานสามารถเปิดรับชม ค้นหา จัดเก็บรายการ "ดูภายหลัง" / "วิดีโอที่ชอบ" และดูประวัติการเข้าชมเพื่อความบันเทิงส่วนตัวได้ตามปกติ',
      'ห้ามนำหน้าเว็บหรือระบบดึงรายการวิดีโอไปใช้ในเชิงพาณิชย์ แอบอ้างเป็นตัวแทนทางการของค่ายเพลงหรือศิลปิน เก็บเกี่ยวข้อมูลอัตโนมัติ (Scraping) เกินสมควร หรือกระทำการที่ละเมิดข้อกำหนดการให้บริการของ YouTube',
    ],
  },
  {
    number: '5',
    title: 'ความเป็นส่วนตัวและการจัดเก็บข้อมูลบนอุปกรณ์',
    icon: <Lock className="w-5 h-5 text-[#FF0033]" />,
    points: [
      'DICETUBE ไม่บังคับสมัครสมาชิก ไม่มีการเก็บรหัสผ่าน อีเมล หรือข้อมูลส่วนบุคคลของผู้เข้าชมไว้ในฐานข้อมูลเซิร์ฟเวอร์',
      'ข้อมูลการโต้ตอบภายในหน้าเว็บ (เช่น โหมดสว่าง/มืด ประวัติการเข้าชม รายการดูภายหลัง หรือความคิดเห็นชั่วคราวในหน้าเว็บ) จะทำงานเฉพาะในเบราว์เซอร์ของคุณเท่านั้น ส่วนการเล่นวิดีโอผ่าน YouTube Embed อยู่ภายใต้นโยบายความเป็นส่วนตัวและข้อกำหนดของ YouTube / Google',
    ],
  },
  {
    number: '6',
    title: 'ความพร้อมใช้งานและการปรับปรุงข้อกำหนด',
    icon: <RefreshCw className="w-5 h-5 text-[#FF0033]" />,
    points: [
      `ความพร้อมใช้งานของวิดีโอแต่ละรายการขึ้นอยู่กับสถานะบนช่อง ${DICE_YOUTUBE_HANDLE} หากเจ้าของช่องตั้งค่าเป็นส่วนตัว ลบคลิป หรือปิดการฝังวิดีโอ (Embed) คลิปดังกล่าวจะไม่สามารถเล่นบนหน้านี้ได้โดยอัตโนมัติ`,
      'ผู้ดูแลเว็บไซต์ขอสงวนสิทธิ์ในการปรับปรุงฟีเจอร์ การจัดหมวดหมู่ หรือแก้ไขข้อกำหนดการใช้งานฉบับนี้ให้เหมาะสมตามการใช้งานจริงโดยไม่จำเป็นต้องแจ้งให้ทราบล่วงหน้า',
    ],
  },
];

export const TermsOfServiceView: React.FC<TermsOfServiceViewProps> = ({ onBackHome }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-16">
      <div className="flex flex-wrap items-center gap-2.5 mb-6">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับหน้าแรก</span>
        </button>
        <a
          href="https://prizefordice.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <Globe className="w-4 h-4" />
          <span>กลับสู่เว็บไซต์ prizefordice.com</span>
          <ExternalLink className="w-3.5 h-3.5 opacity-70" />
        </a>
      </div>

      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#181818] p-6 sm:p-8 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FF0033]">
              DICETUBE · {DICE_YOUTUBE_HANDLE}
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
              ข้อกำหนดการใช้งาน (Terms of Service)
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              ข้อตกลงการใช้งานสำหรับเว็บศูนย์รวมสื่อวง DICE จากช่อง YouTube ทางการ {DICE_YOUTUBE_HANDLE} · อัปเดตล่าสุด 1 ธันวาคม 2026
            </p>
          </div>
          <a
            href={`https://www.youtube.com/channel/${DICE_YOUTUBE_CHANNEL_ID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-4 rounded-full bg-[#FF0033] hover:bg-red-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <span>ไปที่ช่อง YouTube ทางการ</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="space-y-4">
        {SECTIONS.map((sec) => (
          <section
            key={sec.number}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141414] p-5 sm:p-6"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-red-500/10 dark:bg-red-500/15 flex items-center justify-center shrink-0">
                {sec.icon}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
                {sec.number}. {sec.title}
              </h2>
            </div>
            <ul className="space-y-2.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 pl-1">
              {sec.points.map((point, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="text-zinc-400 dark:text-zinc-500 select-none">•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#181818] p-5 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
        <span>
          การใช้งาน YouTube Player บนเว็บไซต์นี้ถือว่าผู้ใช้ยอมรับข้อกำหนดของ YouTube Terms of Service ร่วมด้วย
        </span>
        <a
          href="https://www.youtube.com/t/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-white hover:underline whitespace-nowrap"
        >
          <span>YouTube Terms of Service</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
