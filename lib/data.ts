// All asset data lives in this file. There is no database.
//
// To update a list: copy the rows from Excel and paste them between the
// backticks of the right section. Column order (separated by tabs):
//   Asset Code, User Name, Hostname, Windows Version, Status (optional),
//   Email (optional; leave the Status column empty if there is no status)
// Blank lines are ignored.

export type SectionId = "epc" | "sobadhanvi" | "yugadhanvi" | "accounts";

export const SECTIONS: { id: SectionId; name: string; short: string }[] = [
  { id: "epc", name: "EPC", short: "EPC" },
  { id: "sobadhanvi", name: "Sobadhanvi", short: "Soba" },
  { id: "yugadhanvi", name: "Yugadhanvi", short: "Yuga" },
  { id: "accounts", name: "Accounts Office, Kerawalapitiya", short: "Accounts" },
];

export const ROWS: Record<SectionId, string> = {
  epc: `
LDV-EPC-LT-0001	Mahawatta	EPC-LAP-MAHAWATTA	10 Pro
LDV-EPC-LT-0002	Harshana	EPC-LAP-HARSANA	11 Pro
LDV-EPC-LT-0003	Amali	EPC-LAP-AMALI	11 PRO
LDV-EPC-LT-0004	Dilanka	EPC-LAP-DILANKA	11 PRO
LDV-EPC-LT-0005	Piyumika	EPC-LAP-PIYUMIKA	11 Pro
LDV-EPC-LT-0006	Dinesh	EPC-LAP-DINESH	11 Pro
LDV-EPC-LT-0007	Nuwan	EPC-LAP-NUWAN	11 Pro
LDV-EPC-LT-0008	Janitha	EPC-LAP-JANITH	11 Pro
LDV-EPC-LT-0009	Prashan	EPC-LAP-PRASHAN	11 Pro
LDV-EPC-LT-0010	Sajitha	EPC-LAP-SAJITHA	11 Pro
LDV-EPC-LT-0011	Vimukthi	EPC-LAP-VIMUKTHI	11 Pro
LDV-EPC-LT-0012	Sohil aliyar	EPC-LAP-SOHIL	11 Pro
LDV-EPC-LT-0013	Chathura	EPC-LAP-CHATHURAMADUSANKA	11 Pro
LDV-EPC-LT-0014	Nisansala	EPC-LAP-NISANSALA	11 Pro
LDV-EPC-LT-0015	Iresha	EPC-LAP-IRESHA	11 Pro
LDV-EPC-LT-0016	Chaaminda	EPC-LAP-CHAAMINDA	11 Pro
LDV-EPC-LT-0017	Prasanga	EPC-LAP-PRASANGA	11 Pro
LDV-EPC-LT-0018	Kanishka	EPC-LAP-DESHAN	11 Pro
LDV-EPC-LT-0019	Indika Thilakarathna	EPC-LAP-INDIKA	11 Pro
LDV-EPC-LT-0020	Naveen	EPC-LAP-NAVEEN	11 Pro
LDV-EPC-LT-0021	Dinusha Nawarattna	EPC-LAP-DINUSHA	11 Pro
LDV-EPC-LT-0022	Lahiru Delishaka	EPC-LAP-LAHIRU	11 Pro
LDV-EPC-LT-0023	Thushara Amarasooriya	EPC-LAP-THUSHARA	11 Pro
LDV-EPC-LT-0024	Shahira	EPC-LAP-SHARHIRA	11 Pro
LDV-EPC-LT-0025	Amandi	EPC-LAP-AMANDI	11 Pro
LDV-EPC-LT-0026	Kavishka	EPC-LAP-KAVISHKA	11 Pro
LDV-EPC-LT-0027	Mayura	EPC-LAP-MAYURA	11 Pro
LDV-EPC-LT-0028	Gayan Madusanka	EPC-LAP-GAYAN	11 Pro
LDV-EPC-LT-0029	Lakshan	EPC-LAP-LAKSHAN	11 Pro
LDV-EPC-LT-0030	Chamidu Adithaya	EPC-LAP-ADITHYA	11 Pro
LDV-EPC-LT-0031	Dilshan	EPC-LAP-DILSHAN	11 Pro
LDV-EPC-LT-0032	Pasindu Neranjana	EPC-LAP-PASINDU	11 Pro
LDV-EPC-LT-0033	Harsha Prasad	EPC-LAP-HARSHA	11 Pro

LDV-EPC-DT-0001	Athulathmudali	EPC-DES-ATHULATH	10 Pro
LDV-EPC-DT-0002	Akalanka	EPC-DESKTOP-AKALANKA	11 Business
LDV-EPC-DT-0003	Sadamini	EPC-DES-NAYANATHARA	11 Pro
LDV-EPC-DT-0004	Theja	EPC-DES-THEJA	11 Pro
LDV-EPC-DT-0005	Lasantha	EPC-DESKTOP-LASANTHA	11 Business
LDV-EPC-DT-0006	Chikera	EPC-DES-CHIKERA	10 Pro
LDV-EPC-DT-0007	Nalinda	EPC-DES-NALINDA	11 Pro
`,

  sobadhanvi: `
LDV-SOB-LT-0001	Udara Ranawaka	SOBA-LAP-RANAWAKA	11 PRO	Done
LDV-SOB-LT-0002	Theshani Malindya	SOBA-LAP-TEMP01	11 PRO	Done
LDV-SOB-LT-0003	Sameera Madusanka	SOBA-LAP-SAMEERA	11 PRO	Done
LDV-SOB-LT-0004	Mayumi Asangika	SOBA-LAP-MAYUMI	11 PRO	Done
LDV-SOB-LT-0005	Nithya Yugani	SOBA-LAP-NITHYA	11 PRO	Done
LDV-SOB-LT-0006	Shashika Prabhashwara	ACC-LAP-SHASHIKA	11 PRO	Done
LDV-SOB-LT-0007	Pubudu Saman Kumara	SOBA-LAP-PUBUDU-S	11 PRO	Done
LDV-SOB-LT-0008	Shiran vidyarathna	SOBA-LAP-SHIRAN	11 PRO	Done
LDV-SOB-LT-0009	Ruchika prashan	SOBA-LAP-PRASHAN	11 PRO	Done
LDV-SOB-LT-0010	Treshan Rajinda	SOBA-LAP-TRESHAN	11 PRO	Done
LDV-SOB-LT-0011	Chandika Agalawaththa	SOBA-LAP-CHANDIKA	11 PRO	Done
LDV-SOB-LT-0012	Kaveesh Gimhana	SOBA-LAP-KAVEESH	11 PRO	Done
LDV-SOB-LT-0013	Shamika Malawiarachchi	SOBA-LAP-SHAMIKA	11 PRO	Done
LDV-SOB-LT-0014	Isuru Udara	SOBA-LAP-ISURU	11 PRO	Done
LDV-SOB-LT-0015	Devini Silva	SOBA-LAP-DEVINI	11 PRO	Done
LDV-SOB-LT-0016	Lahiru Jayashan	ACC-Lap-LAHIRU	11 PRO	Done
LDV-SOB-LT-0017	Dinuka Priyashan	SOBA-LAP-DINUKA	11 PRO	Done
LDV-SOB-LT-0018	Sumith Senevirathna	SOBA-LAP-SUMITH	11 PRO	Done
LDV-SOB-LT-0019	Sahan Bandara	SOBA-LAP-SAHAN	11 PRO	Done
LDV-SOB-LT-0020	Nimesh Rajakaruna	SOBA-LAP-NIMESH	11 PRO	Done
LDV-SOB-LT-0021	Akila Vithanage	SOBA-LAP-AKILA	11 PRO	Done
LDV-SOB-LT-0022	Jayani Samarawickrama	SOBA-LAP-JAYANI	11 PRO	Done
LDV-SOB-LT-0023	Isuru Uthpala	SOBA-LAP-ISURU	11 PRO	Pending
LDV-SOB-LT-0024	Kavindu Gimhana	SOBA-LAP-KAVINDU	11 PRO	Done
LDV-SOB-LT-0025	Anil Rathnayaka	SOBA-LAP-ANIL	11 PRO	Done
LDV-SOB-LT-0026	Jethro Jeyaraj	SOBA-LAP-JETHRO	11 PRO	Done
LDV-SOB-LT-0027	Pasindu Samaranayaka	SOBA-LAP-PASINDUS	11 PRO	Done
LDV-SOB-LT-0028	Amila Premarathna	SOBA-LAP-AMILA	11 PRO	Done
LDV-SOB-LT-0029	Pasindu Supun Gamage	SOBA-LAP-SUPUNG	11 PRO	Pending
LDV-SOB-LT-0030	Yashan Premasiri	SOBA-LAP-YASHAN	11 PRO	Done
LDV-SOB-LT-0031	Fathima Inasa	SOBA-LAP-FATHIMA	11 PRO	Pending
LDV-SOB-LT-0032	Kasun Ranawana	SOBA-LAP-KASUN	11 PRO	Done
LDV-SOB-LT-0033	Controll Desktop	Soba_PTW	11 PRO	device not found

LDV-SOB-DT-0001	Ranjith	SOBA-DES-RANJITH	11 PRO	Done
LDV-SOB-DT-0002	Kumara	SOBA-DES-CSO	11 PRO	device not found
LDV-SOB-DT-0003	Shift Eng Desktop	SOBA-DES-SHIFT-ENG	11 PRO	Done

LDV-SOB-MB-0001	Janith Udara	Janith Mac Book	Mac OS 26.3
LDV-SOB-MB-0002	Kolitha Malan	Kolitha Mac Book	Mac OS 26.3
LDV-SOB-MB-0003	Shakthi	Shakthi Mac Book	Mac OS 26.3
`,

  yugadhanvi: `
LDV-YUG-LT-0001	Imesha Gayathri	YUGA-LAP-IMESHA	11 PRO	Done
LDV-YUG-LT-0002	Danika	YUGA-LAP-DANIKA	11 PRO	Done
LDV-YUG-LT-0003	Pubuditha	YUGA-LAP-RASANGA	11 PRO	Done
LDV-YUG-LT-0004	Jaanaka	YUG-LAP-JAANAKA	11 PRO	Done
LDV-YUG-LT-0005	Mahesh Mudannayaka	YUGA-LAP-MAHESHMUDANNAYAKA	11 PRO	Done
LDV-YUG-LT-0006	Sonal Senanayaka	YUGA-LAP-SONAL	11 PRO	Done
LDV-YUG-LT-0007	Milinda	YUGA-LAP-MILINDA	11 PRO	Done
LDV-YUG-LT-0008	Maduranga	YUGA-LAP-MADURANGA	11 PRO	Done
LDV-YUG-LT-0009	Anjana	YUGA-LAP-ANUJA	11 PRO	Done
LDV-YUG-LT-0010	Chandimal	YUGA-LAP-CHANDIMAL	11 PRO	Done
LDV-YUG-LT-0011	Manthila	YUGA-LAP-MANTHILA	11 PRO	Done
LDV-YUG-LT-0012	Chirantha	YUGA-LAP-CHIRANTHA	11 PRO	Done
LDV-YUG-LT-0013	Sandali	YUGA-LAP-SANDALI	11 PRO	Done
LDV-YUG-LT-0014	Kaveesha Piyumantha	YUGA-LAP-KAVEESHA	11 PRO	Done
LDV-YUG-LT-0015	Sadaruwan Wickramasinghe	YUGA-LAP-SANDARUWAN	11 PRO	Done
LDV-YUG-LT-0016	Ashen	YUGA-LAP-ASEHN	11 PRO	Done
LDV-YUG-LT-0017	Sumanga NIshal	NISHAL-NB	11 PRO	Done
LDV-YUG-LT-0018	Geethani Ramya	GEETHANI-NB	11 PRO	Done
LDV-YUG-LT-0019	Tharindu Nanayakkara	YUGA-LAP-THARINDU	11 PRO	Done
LDV-YUG-LT-0020	Sameera Marapperuma	YUGA-LAP-SAMEERA	11 PRO	Done
LDV-YUG-LT-0021	Asitha Weerasinghe	YUGA-LAP-ASITHA	11 PRO	Done
LDV-YUG-LT-0022	Sasidu Gunawardena	YUGA-LAP-SASINDU	11 PRO	Done
LDV-YUG-LT-0023	Pramith Andradi	PRAMITH-NB	11 PRO	Done
LDV-YUG-LT-0024	Achintha Sarangi	YUGA-LAP-ACHINTHA	11 PRO	Done
LDV-YUG-LT-0025	Udara Chathuranga	UDARA-NB	11 PRO	Done
LDV-YUG-LT-0026	Gimhan	SOBA-LAP-GIMHAN	11 PRO	Done
LDV-YUG-LT-0027	Lahiru Weerakoon	YUGA-LAP-LAHIRU	11 PRO	Pending
LDV-YUG-LT-0028	Pasindu Fernando	YUGA-LAP-PASINDU	11 PRO	Done
LDV-YUG-LT-0029	Thisara Amarasinghe	YUGA-LAP-THISARA	11 PRO	Done
LDV-YUG-LT-0030	Kasun Hapuarachchi	YUGA-LAP-KASUN	11 PRO	Done
LDV-YUG-LT-0031	Amila Jayarathne	YUGA-LAP-AMILA	11 PRO	Done
LDV-YUG-LT-0032	Janaka	YUGA-LAP-JANAKA	11 PRO	Done
LDV-YUG-LT-0033	Udith Mahagamage	YUGA-LAP-UDITHA	11 PRO	Done
LDV-YUG-LT-0034	Imalka Perera	YUGA-LAP-IMALKA	11 PRO	Done
LDV-YUG-LT-0035	Mechanical Engineers	YUGA-LAP-DWG	11 PRO	Done
LDV-YUG-LT-0036	Sameera Liyanage	YUGA-LAP-SAMEERALIYANAGE	11 PRO	Done
LDV-YUG-LT-0037	Dinesh Priyankara	YUGA-LAP-DINESH	11 PRO	Done
LDV-YUG-LT-0038	Prasad	YUGA-LAP-PRASAD	11 PRO	Done
LDV-YUG-LT-0039	Chamru Kekirideniya	YUGA-LAP-CHAMRU	11 PRO	Done
LDV-YUG-LT-0040	Nimesh Deshan	YUGA-LAP-NIMESH	11 PRO	Done
LDV-YUG-LT-0041	Nishadi	YUGA-LAP-NISHADI	11 HOME	Done
LDV-YUG-LT-0042	Chanuga Liyanage	YUGA-LAP-CHANUGA	11 PRO	Pending
LDV-YUG-LT-0043	Deepika Weediyaarachchi	YUGA-LAP-DEEPIKA	11 PRO	Pending
LDV-YUG-LT-0044	Yuga Power Plant Lab	YUGA-LAP-LAB	11 PRO	Done
LDV-YUG-LT-0045	Gayan Chathuranga	YUGA-LAP-GAYAN	11 PRO	Done

LDV-YUG-DT-0001	Dakshitha	YUGA-DES-DAKSHITHA	11 PRO	Done
LDV-YUG-DT-0002	Yuga Power Plant Lab	YUGA-DEK-LAB	11 PRO	Done
LDV-YUG-DT-0003	Jagath Sampath	YUGA-DES-JAGATH	11 PRO	Done

LDV-YUG-MB-0001	Malinda	Malinda MacBook	Mac	Pending
LDV-YUG-MB-0002	Janitha Jayasinghe	Janitha's MacBook	Mac	Pending
LDV-YUG-MB-0003	Chandima M Perera		Mac	Pending
LDV-YUG-MB-0004	Waruna Perera	Waruna's Macbook	Mac	Pending
LDV-YUG-MB-0005	Harsitha Ananda		Mac	Pending
LDV-YUG-MB-0006	Herath Bandara		Mac	Pending
LDV-YUG-MB-0007	Thilina Ranasinghe		Mac	Pending
LDV-YUG-MB-0008	Chathura Senanayake		Mac	Pending
LDV-YUG-MB-0009	Dilan Ranahansa		Mac	Pending
`,

  accounts: `
LDV-ACCKP-LT001	Imalsha Bhagya	ACC-LAP-BHAGYA	11 PRO	Done
LDV-ACCKP-LT002	Ishen Malan	ACC-LAP-MALAN	11 PRO	Done
LDV-ACCKP-LT003	Jayantha Pathmasiri	ACC-LAP-JAYANTA	11 PRO	Done
LDV-ACCKP-LT004	Kavya Ranmini	ACC-LAP-KAVYA	11 PRO	Done
LDV-ACCKP-LT005	Moris Sunanda	ACC-LAP-MORIS	11 PRO	Done
LDV-ACCKP-LT006	P K A Sisira	ACC-LAP-SISIRA	11 PRO	Done
LDV-ACCKP-LT007	Pabodha Chanaki	ACC-LAP-PABODHA	11 PRO	Done
LDV-ACCKP-LT008	Semini Dissanayaka	ACC-LAP-SEMINI	11 PRO	Done
LDV-ACCKP-LT009	Sudesh Madushanka	ACC-LAP-SUDESH	11 PRO	Done
LDV-ACCKP-LT010	Udara Lahiru	ACC-LAP-UDARA	11 PRO	Done
LDV-ACCKP-LT011	Udari Perera	ACC-LAP-UDARI	11 PRO	Done
LDV-ACCKP-LT012	Uvin Induwara	ACC-LAP-UVININDUWARA	11 PRO	Done
LDV-ACCKP-LT013	W P Isuru Bhagya	ACC-LAP-ISURU	11 PRO	Done
LDV-ACCKP-LT014	Thushan Tharaka	IT-LAP-THARAKA	11 PRO	Done
`,
};
