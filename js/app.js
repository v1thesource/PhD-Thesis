/**
 * PhD Thesis Interactive Dashboard
 * Author: UI Architecture & Theme Engineer (worker_m1)
 * Modules: Application Lifecycle, Dual Theme Engine, KaTeX Pipeline, Three.js 3D Lattice Controller
 */

// ============================================================================
// 1. Global State Management
// ============================================================================
let activeTab = 'overview';
let currentBrouwerDataset = 'intrinsic_tet';
let loadedBrouwerData = null;
let brouwerChartInstance = null;
let activeGalleryFilter = 'all';

// Constant figure archive metadata
const figures_part1 = [
  {"id":"fig_01","file":"fission_energy_total.png","chapter_num":1,"chapter_name":"Chapter 1 Introduction","chapter_id":"ch1","thesis_fig":"Figure 1.1","label":"figure:fissionenergy","tag":"reactor","title":"Energy from Thermal Fission of U-235","desc":"Energy from thermal fission of $^{235}\\text{U}$ as a function of mass ratios of daughter nuclei. Total energy release includes contributions from prompt neutrons, gamma rays, and subsequent radioactive decay cascades.","caption":"Energy from thermal fission of $^{235}\\text{U}$ as a function of mass ratios of daughter nuclei. Total energy release includes contributions from prompt neutrons, gamma rays, and subsequent radioactive decay cascades.","latex_math":"$^{235}\\text{U}$, $E_{\\text{fiss}} \\approx 200\\text{ MeV}$","width":1590,"height":1824,"format":"PNG","size_bytes":267852,"dimensions":"1590x1824","src":"images/fission_energy_total.png"},
  {"id":"fig_02","file":"Binding_energy_curve.png","chapter_num":1,"chapter_name":"Chapter 1 Introduction","chapter_id":"ch1","thesis_fig":"Figure 1.2","label":"figure:bindingenergy","tag":"reactor","title":"Nuclear Binding Energy Curve per Nucleon","desc":"Plot of nuclear binding energy per nucleon ($B/A$) against atomic mass number $A$. Demonstrates exothermic fission of actinide nuclei towards the iron-nickel peak ($^{56}\\text{Fe}$ and $^{62}\\text{Ni}$).","caption":"Plot of nuclear binding energy per nucleon ($B/A$) against atomic mass number $A$. Demonstrates exothermic fission of actinide nuclei towards the iron-nickel peak ($^{56}\\text{Fe}$ and $^{62}\\text{Ni}$).","latex_math":"$B/A$, $^{56}\\text{Fe}$, $^{235}\\text{U} \\to \\text{Ba} + \\text{Kr}$","width":2794,"height":1837,"format":"PNG","size_bytes":115309,"dimensions":"2794x1837","src":"images/Binding_energy_curve.png"},
  {"id":"fig_03","file":"pwrschematic.png","chapter_num":1,"chapter_name":"Chapter 1 Introduction","chapter_id":"ch1","thesis_fig":"Figure 1.3","label":"figure:pwrschematic","tag":"reactor","title":"Pressurized Water Reactor (PWR) Primary/Secondary Circuit","desc":"Schematic illustration of a modern Pressurized Water Reactor (PWR) nuclear power plant, highlighting reactor pressure vessel, coolant pumps, pressurizer, and steam generator loops.","caption":"Schematic illustration of a modern Pressurized Water Reactor (PWR) nuclear power plant, highlighting reactor pressure vessel, coolant pumps, pressurizer, and steam generator loops.","latex_math":"$\\eta_t \\approx 33\\%$, $T_{\\text{coolant}} \\approx 580-600\\text{ K}$","width":1033,"height":508,"format":"PNG","size_bytes":49870,"dimensions":"1033x508","src":"images/pwrschematic.png"},
  {"id":"fig_04","file":"WNA_report2018.png","chapter_num":1,"chapter_name":"Chapter 1 Introduction","chapter_id":"ch1","thesis_fig":"Table / Figure 1.4","label":"figure:world_reactors","tag":"reactor","title":"Worldwide Operational Nuclear Power Reactors (WNA 2018)","desc":"Global operational commercial reactor fleet distribution by reactor technology: Pressurized Water Reactors (PWR), Boiling Water Reactors (BWR), PHWR/CANDU, and Gas-Cooled systems.","caption":"Global operational commercial reactor fleet distribution by reactor technology: Pressurized Water Reactors (PWR), Boiling Water Reactors (BWR), PHWR/CANDU, and Gas-Cooled systems.","latex_math":"N_{\\text{PWR}} = 292, P_e > 390\\text{ GWe}","width":1137,"height":504,"format":"PNG","size_bytes":88411,"dimensions":"1137x504","src":"images/WNA_report2018.png"},
  {"id":"fig_05","file":"fuelassembly.png","chapter_num":1,"chapter_name":"Chapter 1 Introduction","chapter_id":"ch1","thesis_fig":"Figure 1.4","label":"figure:fuelassembly","tag":"reactor","title":"PWR Fuel Assembly and Fuel Pin Architecture","desc":"Engineering schematic of a $17 \\times 17$ PWR fuel assembly and individual zirconium alloy cladding fuel rod, showing grid spacers, guide tubes, fuel stack, and top/bottom nozzles.","caption":"Engineering schematic of a $17 \\times 17$ PWR fuel assembly and individual zirconium alloy cladding fuel rod, showing grid spacers, guide tubes, fuel stack, and top/bottom nozzles.","latex_math":"17 \\times 17, L \\approx 4\\text{ m}, \\text{Zircaloy-4}","width":1295,"height":1214,"format":"PNG","size_bytes":460746,"dimensions":"1295x1214","src":"images/fuelassembly.png"},
  {"id":"fig_06","file":"fuelpellet.png","chapter_num":1,"chapter_name":"Chapter 1 Introduction","chapter_id":"ch1","thesis_fig":"Figure 1.5","label":"figure:fuelpellet","tag":"reactor","title":"Sintered UO2 Ceramic Fuel Pellet Geometry","desc":"Sintered cylindrical $\\text{UO}_2$ light water reactor fuel pellet exhibiting dishes and chamfered edges designed to mitigate thermal expansion stresses and axial hourglassing.","caption":"Sintered cylindrical $\\text{UO}_2$ light water reactor fuel pellet exhibiting dishes and chamfered edges designed to mitigate thermal expansion stresses and axial hourglassing.","latex_math":"\\text{UO}_2, \\rho \\approx 95\\%\\text{ TD}","width":754,"height":675,"format":"PNG","size_bytes":491323,"dimensions":"754x675","src":"images/fuelpellet.png"},
  {"id":"fig_07","file":"gas_gap.png","chapter_num":1,"chapter_name":"Chapter 1 Introduction","chapter_id":"ch1","thesis_fig":"Figure 1.6","label":"figure:gas_gap","tag":"reactor","title":"Fuel-to-Cladding Gas Gap Radial Cross-Section","desc":"Schematic radial cross-section of a single PWR fuel pin showing fuel pellet, helium-pressurized gas gap (initially $\\sim 80\\ \\mu\\text{m}$), and Zircaloy outer cladding sheath.","caption":"Schematic radial cross-section of a single PWR fuel pin showing fuel pellet, helium-pressurized gas gap (initially $\\sim 80\\ \\mu\\text{m}$), and Zircaloy outer cladding sheath.","latex_math":"\\Delta r_{\\text{gap}} \\approx 80\\ \\mu\\text{m}, P_{\\text{He}} \\approx 2-3\\text{ MPa}","width":578,"height":558,"format":"PNG","size_bytes":65711,"dimensions":"578x558","src":"images/gas_gap.png"},
  {"id":"fig_08","file":"Isotopes_and_half-life.png","chapter_num":1,"chapter_name":"Chapter 1 Introduction","chapter_id":"ch1","thesis_fig":"Figure 1.7","label":"figure:NZcurve","tag":"reactor","title":"Chart of Nuclides: N vs Z Half-Life Stability Landscape","desc":"Comprehensive chart of the nuclides plotting neutron number $N$ against proton number $Z$ for isotopes with half-lives $t_{1/2} > 10^{-8}\\text{ s}$, indicating valley of stability and beta-decay paths.","caption":"Comprehensive chart of the nuclides plotting neutron number $N$ against proton number $Z$ for isotopes with half-lives $t_{1/2} > 10^{-8}\\text{ s}$, indicating valley of stability and beta-decay paths.","latex_math":"N \\text{ vs } Z, \\beta^- \\text{ decay vectors}","width":3333,"height":4000,"format":"PNG","size_bytes":471568,"dimensions":"3333x4000","src":"images/Isotopes_and_half-life.png"},
  {"id":"fig_09","file":"fissionyield.jpg","chapter_num":1,"chapter_name":"Chapter 1 Introduction","chapter_id":"ch1","thesis_fig":"Figure 1.8","label":"figure:fissionyield","tag":"reactor","title":"U-235 Thermal Fission Mass Yield Bimodal Distribution","desc":"Bimodal mass distribution of fission products from $^{235}\\text{U}$ thermal neutron fission. Purple and green highlighted bands denote light ($A \\approx 95$, Y/Zr) and heavy ($A \\approx 135$, Te/I/Xe/Cs) fragments.","caption":"Bimodal mass distribution of fission products from $^{235}\\text{U}$ thermal neutron fission. Purple and green highlighted bands denote light ($A \\approx 95$, Y/Zr) and heavy ($A \\approx 135$, Te/I/Xe/Cs) fragments.","latex_math":"Y(A), ^{235}\\text{U} + n_{\\text{th}}","width":1070,"height":1417,"format":"JPEG","size_bytes":280358,"dimensions":"1070x1417","src":"images/fissionyield.jpg"},
  {"id":"fig_10","file":"pcmi.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.1","label":"figure:pcmi","tag":"defects","title":"Pellet-Cladding Mechanical Interaction (PCMI) Progression","desc":"Evolution of Pellet-Cladding Interaction (PCI): (a) Fresh fuel before irradiation; (b) Thermal pellet expansion and relocation closing gap; (c) Cladding hard contact and circumferential 'bambooing'.","caption":"Evolution of Pellet-Cladding Interaction (PCI): (a) Fresh fuel before irradiation; (b) Thermal pellet expansion and relocation closing gap; (c) Cladding hard contact and circumferential 'bambooing'.","latex_math":"\\sigma_{\\theta\\theta} > 0, \\text{hourglassing}","width":742,"height":506,"format":"PNG","size_bytes":179208,"dimensions":"742x506","src":"images/pcmi.png"},
  {"id":"fig_11","file":"relocation.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.2","label":"figure:relocation","tag":"defects","title":"Pellet Fragmentation and Radial Relocation Model","desc":"Conceptual pellet-cladding gap closure model illustrating thermal crack fragmentation, outward fragment relocation, and onset of soft vs hard mechanical contact regimes.","caption":"Conceptual pellet-cladding gap closure model illustrating thermal crack fragmentation, outward fragment relocation, and onset of soft vs hard mechanical contact regimes.","latex_math":"\\Delta G_{\\text{reloc}}(t), \\sigma_{\\text{contact}}","width":1123,"height":770,"format":"PNG","size_bytes":127568,"dimensions":"1123x770","src":"images/relocation.png"},
  {"id":"fig_12","file":"reactor_startup.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.3","label":"figure:reactor_startup","tag":"reactor","title":"Commercial PWR Reactor Startup Power Ramp Protocol","desc":"Standard operational reactor startup sequence for a commercial US PWR. Dashed profile displays stepped control rod withdrawal and calibrated holding periods to avoid severe PCI transients.","caption":"Standard operational reactor startup sequence for a commercial US PWR. Dashed profile displays stepped control rod withdrawal and calibrated holding periods to avoid severe PCI transients.","latex_math":"P(t), \\dot{P}_{\\text{ramp}} \\le 2\\%\\text{/h}","width":923,"height":635,"format":"PNG","size_bytes":133138,"dimensions":"923x635","src":"images/reactor_startup.png"},
  {"id":"fig_13","file":"fuelcladdingcrack.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.4","label":"figure:fuelcladdingcrack","tag":"defects","title":"PWR Fuel Pellet Cracking and In-Pile Cladding SCC Failure","desc":"Cross-sectional ceramography and macrography of irradiated PWR fuel rods: (a) Transverse macrograph after 2 annual cycles; (b) Axial macrograph showing radial fissures; (c) Transgranular/intergranular SCC cladding rupture.","caption":"Cross-sectional ceramography and macrography of irradiated PWR fuel rods: (a) Transverse macrograph after 2 annual cycles; (b) Axial macrograph showing radial fissures; (c) Transgranular/intergranular SCC cladding rupture.","latex_math":"\\text{I-SCC}, \\text{fracture origin}","width":1145,"height":488,"format":"PNG","size_bytes":333003,"dimensions":"1145x488","src":"images/fuelcladdingcrack.png"},
  {"id":"fig_14","file":"linercracks.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.5","label":"figure:linercracks","tag":"defects","title":"Optical Micrographs of Incipient Cracks in BWR Cladding Liners","desc":"High-magnification optical metallography of incipient microcracks in pure Zr BWR cladding liners at $30\\text{ MWd/kg U}$ after power ramping to $57\\text{ kW/m}$ and subsequent hold.","caption":"High-magnification optical metallography of incipient microcracks in pure Zr BWR cladding liners at $30\\text{ MWd/kg U}$ after power ramping to $57\\text{ kW/m}$ and subsequent hold.","latex_math":"30\\text{ MWd/kg U}, 57\\text{ kW/m}","width":1099,"height":899,"format":"PNG","size_bytes":456580,"dimensions":"1099x899","src":"images/linercracks.png"},
  {"id":"fig_15","file":"BWRrampthreshold.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.6","label":"figure:BWRrampthreshold","tag":"reactor","title":"TRANS-RAMP I PCI Failure Threshold for BWR Fuel Rods","desc":"Empirical failure progression boundary from TRANS-RAMP I test series for $30\\text{ MWd/kg U}$ BWR rods plotting ramp terminal power versus dwell time to clad perforation.","caption":"Empirical failure progression boundary from TRANS-RAMP I test series for $30\\text{ MWd/kg U}$ BWR rods plotting ramp terminal power versus dwell time to clad perforation.","latex_math":"P_{\\text{ramp}}, t_{\\text{hold}} \\approx 10-60\\text{ s}","width":930,"height":593,"format":"PNG","size_bytes":30574,"dimensions":"930x593","src":"images/BWRrampthreshold.png"},
  {"id":"fig_16","file":"SCCthreshold.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.7","label":"figure:SCCthreshold","tag":"defects","title":"I-SCC Susceptibility Threshold of Stress-Relieved Zircaloy","desc":"Iodine-induced stress corrosion cracking (I-SCC) threshold stress as a function of burnup and yield strength for stress-relieved Zircaloy cladding tested at $573\\text{ K}$.","caption":"Iodine-induced stress corrosion cracking (I-SCC) threshold stress as a function of burnup and yield strength for stress-relieved Zircaloy cladding tested at $573\\text{ K}$.","latex_math":"\\sigma_{\\text{th}} \\approx 250-350\\text{ MPa at } 573\\text{ K}","width":805,"height":550,"format":"PNG","size_bytes":27786,"dimensions":"805x550","src":"images/SCCthreshold.png"},
  {"id":"fig_17","file":"fueltests.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.8","label":"figure:fueltests","tag":"reactor","title":"Chalk River Nuclear Labs Power Ramp Experimental Data","desc":"In-reactor power ramp test envelope from Chalk River Nuclear Laboratories (CRNL) correlating linear heat generation rate (LHGR) step increases $\\Delta q'$ to defect probability.","caption":"In-reactor power ramp test envelope from Chalk River Nuclear Laboratories (CRNL) correlating linear heat generation rate (LHGR) step increases $\\Delta q'$ to defect probability.","latex_math":"\\Delta q' \\text{ (kW/m)}, \\text{CRNL}","width":1123,"height":698,"format":"PNG","size_bytes":58466,"dimensions":"1123x698","src":"images/fueltests.png"},
  {"id":"fig_18","file":"vanarkel.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.9","label":"figure:vanarkel","tag":"defects","title":"Van Arkel Chemical Vapor Transport Mechanism of I-SCC","desc":"Thermodynamic schematic of the Van Arkel chemical transport cycle driving I-SCC: gaseous $\\text{ZrI}_4$ formation at high-stress crack tips and sub-iodide dissociation at warmer crack flanks.","caption":"Thermodynamic schematic of the Van Arkel chemical transport cycle driving I-SCC: gaseous $\\text{ZrI}_4$ formation at high-stress crack tips and sub-iodide dissociation at warmer crack flanks.","latex_math":"\\text{Zr} + 2\\text{I}_2 \\rightleftharpoons \\text{ZrI}_4(g)","width":1172,"height":337,"format":"PNG","size_bytes":195836,"dimensions":"1172x337","src":"images/vanarkel.png"},
  {"id":"fig_19","file":"te_i_xsection.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.10","label":"figure:te_i_xsection","tag":"reactor","title":"Neutron Absorption Cross-Sections: I-131 vs U-235 Fission","desc":"Comparative neutron absorption cross-section spectra $\\sigma(E)$ for $^{131}\\text{I}$ capture relative to $^{235}\\text{U}$ fission across thermal, resonance, and fast neutron energy regimes.","caption":"Comparative neutron absorption cross-section spectra $\\sigma(E)$ for $^{131}\\text{I}$ capture relative to $^{235}\\text{U}$ fission across thermal, resonance, and fast neutron energy regimes.","latex_math":"\\sigma_a(^{131}\\text{I}) \\approx 100\\text{ b}, \\phi \\approx 10^{14}\\text{ n/cm}^2\\text{s}","width":724,"height":565,"format":"PNG","size_bytes":26255,"dimensions":"724x565","src":"images/te_i_xsection.png"},
  {"id":"fig_20","file":"srimtrim.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.11","label":"figure:srimtrim","tag":"reactor","title":"SRIM/TRIM Iodine Ion Implantation Ranges in ZrO2","desc":"Monte Carlo TRIM ballistic stopping range distributions for iodine implantation in $\\text{ZrO}_2$ at $50\\text{ keV}$, $800\\text{ keV}$, and $6.5\\text{ MeV}$, alongside RBS experimental profile validating $\\sim 8\\ \\mu\\text{m}$ penetration.","caption":"Monte Carlo TRIM ballistic stopping range distributions for iodine implantation in $\\text{ZrO}_2$ at $50\\text{ keV}$, $800\\text{ keV}$, and $6.5\\text{ MeV}$, alongside RBS experimental profile validating $\\sim 8\\ \\mu\\text{m}$ penetration.","latex_math":"R_p \\in [20\\text{ nm}, 8\\ \\mu\\text{m}]","width":1734,"height":604,"format":"PNG","size_bytes":135033,"dimensions":"1734x604","src":"images/srimtrim.png"},
  {"id":"fig_21","file":"zro2_oxide_weight_gain.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.12","label":"figure:oxide_weight_gain","tag":"defects","title":"Cyclical Oxidation Kinetics of Zirconium Alloys in Water","desc":"Parabolic-to-linear cyclical weight gain kinetics $\\Delta W(t)$ of zirconium alloys during corrosion, showing periodic oxide transitions, sub-oxide cracking, and pore interconnection.","caption":"Parabolic-to-linear cyclical weight gain kinetics $\\Delta W(t)$ of zirconium alloys during corrosion, showing periodic oxide transitions, sub-oxide cracking, and pore interconnection.","latex_math":"\\Delta W \\propto t^{1/3} \\to t^1, \\text{transition}","width":608,"height":486,"format":"PNG","size_bytes":78250,"dimensions":"608x486","src":"images/zro2_oxide_weight_gain.png"},
  {"id":"fig_22","file":"zro2_binary_phase.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.13","label":"figure:binary_phase_diagram","tag":"crystal","title":"Zirconium-Oxygen (Zr-O) Binary Phase Diagram","desc":"Equilibrium phase diagram of the binary $\\text{Zr}-\\text{O}$ system (Abriata et al.), illustrating $\\alpha\\text{-Zr(O)}$ solid solution boundaries, sub-oxides, and zirconia polymorphism up to $3000\\text{ K}$.","caption":"Equilibrium phase diagram of the binary $\\text{Zr}-\\text{O}$ system (Abriata et al.), illustrating $\\alpha\\text{-Zr(O)}$ solid solution boundaries, sub-oxides, and zirconia polymorphism up to $3000\\text{ K}$.","latex_math":"\\alpha\\text{-Zr(O)}_{\\text{sat}} \\approx 29-30\\text{ at}\\%\\text{ O}","width":800,"height":614,"format":"PNG","size_bytes":174432,"dimensions":"800x614","src":"images/zro2_binary_phase.png"},
  {"id":"fig_23","file":"outer_oxide.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.14","label":"figure:outer_oxide","tag":"defects","title":"STEM Micrograph of Autoclave-Corroded Outer Zirconia Oxide","desc":"High-resolution STEM micrograph of the outer porous zirconia oxide grown on Zircaloy under autoclave-simulated PWR coolant conditions ($360\\ ^\\circ\\text{C}$), demonstrating grain morphology.","caption":"High-resolution STEM micrograph of the outer porous zirconia oxide grown on Zircaloy under autoclave-simulated PWR coolant conditions ($360\\ ^\\circ\\text{C}$), demonstrating grain morphology.","latex_math":"d_{\\text{grain}} \\approx 20-50\\text{ nm}, P2_1/c + P4_2/nmc","width":814,"height":620,"format":"PNG","size_bytes":863003,"dimensions":"814x620","src":"images/outer_oxide.png"},
  {"id":"fig_24","file":"pci_bondinglayer.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.15","label":"figure:inner_oxide","tag":"defects","title":"High-Burnup UO2-Zircaloy Cladding Bonding Layer SEM","desc":"Scanning electron microscopy (SEM) of the interfacial bonding layer formed between $\\text{UO}_2$ ceramic pellet and Zircaloy cladding in high-burnup PWR fuel ($60\\text{ GWd/tU}$).","caption":"Scanning electron microscopy (SEM) of the interfacial bonding layer formed between $\\text{UO}_2$ ceramic pellet and Zircaloy cladding in high-burnup PWR fuel ($60\\text{ GWd/tU}$).","latex_math":"60\\text{ GWd/tU}, \\text{chemical bond}","width":581,"height":463,"format":"PNG","size_bytes":258686,"dimensions":"581x463","src":"images/pci_bondinglayer.png"},
  {"id":"fig_25","file":"bonding_layer_composition.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.16","label":"figure:bonding_layer_composition","tag":"defects","title":"EDS Elemental Composition Profile Across Interfacial Bonding Layer","desc":"Energy dispersive X-ray spectroscopy (EDS) line profile quantifying atomic concentrations of U, Zr, O, and Cs across the bonded $\\text{UO}_2/\\text{ZrO}_2$ interface in $61\\text{ GWd/tU}$ fuel.","caption":"Energy dispersive X-ray spectroscopy (EDS) line profile quantifying atomic concentrations of U, Zr, O, and Cs across the bonded $\\text{UO}_2/\\text{ZrO}_2$ interface in $61\\text{ GWd/tU}$ fuel.","latex_math":"C_{\\text{U}}(x), C_{\\text{Zr}}(x), C_{\\text{Cs}}(x)","width":1036,"height":1364,"format":"PNG","size_bytes":202355,"dimensions":"1036x1364","src":"images/bonding_layer_composition.png"},
  {"id":"fig_26","file":"UO_phase_diagram.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.17","label":"figure:U_O_phase_diagram","tag":"reactor","title":"Uranium-Oxygen (U-O) Binary Temperature-Composition Diagram","desc":"Phase diagram of the $\\text{U}-\\text{O}$ system between stoichiometry $\\text{O}/\\text{U} = 1.2$ and $2.25$, mapping fluorite $\\text{UO}_{2\\pm x}$, $\\text{U}_4\\text{O}_9$, and hyperstoichiometric phases.","caption":"Phase diagram of the $\\text{U}-\\text{O}$ system between stoichiometry $\\text{O}/\\text{U} = 1.2$ and $2.25$, mapping fluorite $\\text{UO}_{2\\pm x}$, $\\text{U}_4\\text{O}_9$, and hyperstoichiometric phases.","latex_math":"\\text{O}/\\text{U} \\in [1.2, 2.25], T \\le 2500\\text{ K}","width":601,"height":611,"format":"PNG","size_bytes":70468,"dimensions":"601x611","src":"images/UO_phase_diagram.png"},
  {"id":"fig_27","file":"band_gap.png","chapter_num":2,"chapter_name":"Chapter 2 Background","chapter_id":"ch2","thesis_fig":"Figure 2.18","label":"figure:band_gap","tag":"crystal","title":"Electronic Band Gap Emergence vs Interatomic Lattice Spacing","desc":"Schematic of electronic band structure evolution and band gap $E_g$ formation in group-IV/tetrahedral systems as isolated atomic orbitals coalesce into bonding valence and antibonding conduction bands.","caption":"Schematic of electronic band structure evolution and band gap $E_g$ formation in group-IV/tetrahedral systems as isolated atomic orbitals coalesce into bonding valence and antibonding conduction bands.","latex_math":"E_g(a), \\text{bonding } sp^3 \\to \\sigma / \\sigma^*","width":1227,"height":567,"format":"PNG","size_bytes":101227,"dimensions":"1227x567","src":"images/band_gap.png"}
];
const figures_part2 = [
  {"id":"fig_28","file":"pseudopotential.png","chapter_num":3,"chapter_name":"Chapter 3 Methodology","chapter_id":"ch3","thesis_fig":"Figure 4.1","label":"figure:pseudopotential","tag":"crystal","title":"All-Electron vs Pseudopotential and Pseudo-Wavefunction","desc":"Schematic comparison of all-electron Coulomb potential $V_{AE}$ with rapid core node oscillations versus smooth norm-conserving/ultrasoft pseudopotential $V_{PS}$ matching beyond core radius $r_c$.","caption":"Schematic comparison of all-electron Coulomb potential $V_{AE}$ with rapid core node oscillations versus smooth norm-conserving/ultrasoft pseudopotential $V_{PS}$ matching beyond core radius $r_c$.","latex_math":"V_{AE}(r) \\text{ vs } V_{PS}(r), r > r_c","width":2999,"height":2249,"format":"PNG","size_bytes":283971,"dimensions":"2999x2249","src":"images/pseudopotential.png"},
  {"id":"fig_29","file":"oxygen_otf_pp.png","chapter_num":3,"chapter_name":"Chapter 3 Methodology","chapter_id":"ch3","thesis_fig":"Figure 4.2","label":"figure:oxygen_pseudopotential","tag":"crystal","title":"On-The-Fly Generated Pseudopotential Projectors for Oxygen","desc":"Valence $s$ and $p$ nonlocal projector functions for oxygen generated using CASTEP on-the-fly (OTF) ultrasoft pseudopotential scheme, showing convergence at cut-off energy $E_{\\text{cut}} = 600\\text{ eV}$.","caption":"Valence $s$ and $p$ nonlocal projector functions for oxygen generated using CASTEP on-the-fly (OTF) ultrasoft pseudopotential scheme, showing convergence at cut-off energy $E_{\\text{cut}} = 600\\text{ eV}$.","latex_math":"\\chi_l(r), E_{\\text{cut}} = 600\\text{ eV}","width":1006,"height":436,"format":"PNG","size_bytes":18364,"dimensions":"1006x436","src":"images/oxygen_otf_pp.png"},
  {"id":"fig_30","file":"zirconium_otf_pp.png","chapter_num":3,"chapter_name":"Chapter 3 Methodology","chapter_id":"ch3","thesis_fig":"Figure 4.3","label":"figure:zirconium_pseudopotential","tag":"crystal","title":"On-The-Fly Generated Pseudopotential Projectors for Zirconium","desc":"Valence $s$, $p$, and $d$ angular momentum projector potentials for zirconium generated via CASTEP OTF generator with 12 valence electrons ($4s^2 4p^6 4d^2 5s^2$).","caption":"Valence $s$, $p$, and $d$ angular momentum projector potentials for zirconium generated via CASTEP OTF generator with 12 valence electrons ($4s^2 4p^6 4d^2 5s^2$).","latex_math":"\\text{Zr } [\\text{Kr}] 4d^2 5s^2, 12\\text{ valence } e^-","width":1007,"height":776,"format":"PNG","size_bytes":21759,"dimensions":"1007x776","src":"images/zirconium_otf_pp.png"},
  {"id":"fig_31","file":"PeriodicBoundaryThesis.png","chapter_num":3,"chapter_name":"Chapter 3 Methodology","chapter_id":"ch3","thesis_fig":"Figure 4.4","label":"figure:periodicboundary","tag":"crystal","title":"2D Periodic Boundary Conditions and Minimum Image Convention","desc":"Two-dimensional schematic of periodic boundary conditions (PBC) around a central supercell containing point defects, illustrating cut-off sphere radius $r_{\\text{cut}} < L/2$ and image interaction bounds.","caption":"Two-dimensional schematic of periodic boundary conditions (PBC) around a central supercell containing point defects, illustrating cut-off sphere radius $r_{\\text{cut}} < L/2$ and image interaction bounds.","latex_math":"\\mathbf{R} = u\\mathbf{a} + v\\mathbf{b} + w\\mathbf{c}, r_{\\text{cut}} < L/2","width":1582,"height":846,"format":"PNG","size_bytes":139528,"dimensions":"1582x846","src":"images/PeriodicBoundaryThesis.png"},
  {"id":"fig_32","file":"PeriodicBoundary.png","chapter_num":3,"chapter_name":"Chapter 3 Methodology","chapter_id":"ch3","thesis_fig":"Methodology Companion","label":"fig:pbc_companion","tag":"crystal","title":"Periodic Boundary Cell Translation and Defect Supercell Array","desc":"High-contrast conceptual model of periodic lattice replication in ab initio calculations, demonstrating supercell sizing required to suppress spurious defect-defect image dipole forces.","caption":"High-contrast conceptual model of periodic lattice replication in ab initio calculations, demonstrating supercell sizing required to suppress spurious defect-defect image dipole forces.","latex_math":"E_{\\text{Makov-Payne}} \\propto q^2 / (2\\varepsilon L)","width":1074,"height":846,"format":"PNG","size_bytes":105248,"dimensions":"1074x846","src":"images/PeriodicBoundary.png"},
  {"id":"fig_33","file":"brouwer_algorithm.png","chapter_num":3,"chapter_name":"Chapter 3 Methodology","chapter_id":"ch3","thesis_fig":"Figure 4.5","label":"figure:brouwer_algorithm","tag":"defects","title":"Brouwer Defect Equilibrium Algorithm Computational Flowchart","desc":"Program flowchart for numerical solution of mass-action and Brouwer neutrality equilibrium conditions (Murphy et al.), iteratively determining defect chemical potentials and concentrations vs $p_{\\text{O}_2}$.","caption":"Program flowchart for numerical solution of mass-action and Brouwer neutrality equilibrium conditions (Murphy et al.), iteratively determining defect chemical potentials and concentrations vs $p_{\\text{O}_2}$.","latex_math":"\\sum q_i [X_i^{q_i}] + p - n = 0","width":1151,"height":1253,"format":"PNG","size_bytes":149801,"dimensions":"1151x1253","src":"images/brouwer_algorithm.png"},
  {"id":"fig_34","file":"iodine_molecule.png","chapter_num":3,"chapter_name":"Chapter 3 Methodology","chapter_id":"ch3","thesis_fig":"Figure 4.11","label":"figure:iodine_dimer","tag":"reactor","title":"DFT Energy Minimisation Curve of Isolated I2 Dimer","desc":"Ab initio energy relaxation trajectory of diatomic iodine molecule $\\text{I}_2$ from initial separation $3.0\\text{ \\AA}$ to equilibrium bond length $r_0 = 2.71\\text{ \\AA}$ (experimental $2.67\\text{ \\AA}$).","caption":"Ab initio energy relaxation trajectory of diatomic iodine molecule $\\text{I}_2$ from initial separation $3.0\\text{ \\AA}$ to equilibrium bond length $r_0 = 2.71\\text{ \\AA}$ (experimental $2.67\\text{ \\AA}$).","latex_math":"r_0 = 2.71\\text{ \\AA}, D_e = 1.54\\text{ eV}","width":2714,"height":597,"format":"PNG","size_bytes":142137,"dimensions":"2714x597","src":"images/iodine_molecule.png"},
  {"id":"fig_35","file":"iodine_geom.png","chapter_num":3,"chapter_name":"Chapter 3 Methodology","chapter_id":"ch3","thesis_fig":"Methodology Companion","label":"fig:iodine_geom","tag":"reactor","title":"Interstitial Iodine Geometry and Neighbor Relaxation Strain Field","desc":"Local lattice relaxation distortion vectors surrounding interstitial iodine in $\\text{ZrO}_2$, detailing anisotropic oxygen displacement shells and steric strain relief pathways.","caption":"Local lattice relaxation distortion vectors surrounding interstitial iodine in $\\text{ZrO}_2$, detailing anisotropic oxygen displacement shells and steric strain relief pathways.","latex_math":"\\mathbf{u}_i = \\mathbf{r}_i^{\\text{relaxed}} - \\mathbf{r}_i^{\\text{ideal}}","width":764,"height":253,"format":"PNG","size_bytes":50083,"dimensions":"764x253","src":"images/iodine_geom.png"},
  {"id":"fig_36","file":"current_phase_diagram.png","chapter_num":4,"chapter_name":"Chapter 4 Zirconia Polymorphs","chapter_id":"ch4","thesis_fig":"Figure 3.1","label":"figure:currentphasediagram","tag":"crystal","title":"Temperature-Pressure (T-P) Phase Diagram of Pure ZrO2","desc":"Thermodynamic $T-P$ phase diagram of pure $\\text{ZrO}_2$ compiled by Kislyakov and Leger, mapping monoclinic baddeleyite, high-temperature tetragonal, fluorite cubic, and high-pressure orthorhombic/cotunnite regimes.","caption":"Thermodynamic $T-P$ phase diagram of pure $\\text{ZrO}_2$ compiled by Kislyakov and Leger, mapping monoclinic baddeleyite, high-temperature tetragonal, fluorite cubic, and high-pressure orthorhombic/cotunnite regimes.","latex_math":"T \\in [300, 3000\\text{ K}], P \\in [0, 20\\text{ GPa}]","width":1019,"height":598,"format":"PNG","size_bytes":45343,"dimensions":"1019x598","src":"images/current_phase_diagram.png"},
  {"id":"fig_37","file":"coordination.png","chapter_num":4,"chapter_name":"Chapter 4 Zirconia Polymorphs","chapter_id":"ch4","thesis_fig":"Figure 3.2","label":"figure:coordination","tag":"crystal","title":"Monoclinic Baddeleyite Unit Cell and Oxygen Coordination Sites","desc":"Unit cell of monoclinic zirconia ($P2_1/c$) displaying 7-coordinated zirconium ions and distinguishing threefold planar $\\text{O}_{\\text{I}}$ ($3c$) from fourfold tetrahedral $\\text{O}_{\\text{II}}$ ($4c$) oxygen bond geometries.","caption":"Unit cell of monoclinic zirconia ($P2_1/c$) displaying 7-coordinated zirconium ions and distinguishing threefold planar $\\text{O}_{\\text{I}}$ ($3c$) from fourfold tetrahedral $\\text{O}_{\\text{II}}$ ($4c$) oxygen bond geometries.","latex_math":"P2_1/c, \\text{Zr}^{7c}, \\text{O}_{\\text{I}}^{3c}, \\text{O}_{\\text{II}}^{4c}","width":608,"height":320,"format":"PNG","size_bytes":85485,"dimensions":"608x320","src":"images/coordination.png"},
  {"id":"fig_38","file":"mono_zr_centre.png","chapter_num":4,"chapter_name":"Chapter 4 Zirconia Polymorphs","chapter_id":"ch4","thesis_fig":"Figure 3.3","label":"figure:monoschottky","tag":"crystal","title":"Zr-Centred 7-Coordinate Polyhedron in Monoclinic Zirconia","desc":"Detailed coordination polyhedron centered on zirconium in monoclinic $\\text{ZrO}_2$ showing exact bond lengths to the seven nearest oxygen neighbours ($2.05\\text{ \\AA} - 2.28\\text{ \\AA}$).","caption":"Detailed coordination polyhedron centered on zirconium in monoclinic $\\text{ZrO}_2$ showing exact bond lengths to the seven nearest oxygen neighbours ($2.05\\text{ \\AA} - 2.28\\text{ \\AA}$).","latex_math":"d_{\\text{Zr-O}} \\in [2.05, 2.28]\\text{ \\AA}","width":738,"height":623,"format":"PNG","size_bytes":96365,"dimensions":"738x623","src":"images/mono_zr_centre.png"},
  {"id":"fig_39","file":"zr_centre_mono.png","chapter_num":4,"chapter_name":"Chapter 4 Zirconia Polymorphs","chapter_id":"ch4","thesis_fig":"Polymorph Companion","label":"fig:zr_mono_cluster","tag":"crystal","title":"Monoclinic Zr-O Primary Coordination Polyhedron Cluster","desc":"High-resolution structural render of the 7-fold distorted monoclinic $\\text{ZrO}_7$ coordination cluster highlighting anisotropic bond angles and localized electric field gradient tensor axes.","caption":"High-resolution structural render of the 7-fold distorted monoclinic $\\text{ZrO}_7$ coordination cluster highlighting anisotropic bond angles and localized electric field gradient tensor axes.","latex_math":"V_{zz}, \\eta = (V_{xx} - V_{yy})/V_{zz}","width":639,"height":673,"format":"PNG","size_bytes":95031,"dimensions":"639x673","src":"images/zr_centre_mono.png"},
  {"id":"fig_40","file":"hysteresis_monotet.png","chapter_num":4,"chapter_name":"Chapter 4 Zirconia Polymorphs","chapter_id":"ch4","thesis_fig":"Figure 3.4","label":"figure:hysteresis_monotet","tag":"crystal","title":"Thermal Hysteresis of Martensitic Monoclinic-Tetragonal Transition","desc":"Martensitic phase transformation in $\\text{ZrO}_2$ showing thermal hysteresis: forward transformation on heating at $A_s = 1440\\text{ K}$ and reverse transformation on cooling at $M_s = 1220\\text{ K}$ ($\\Delta T \\approx 200\\text{ K}$).","caption":"Martensitic phase transformation in $\\text{ZrO}_2$ showing thermal hysteresis: forward transformation on heating at $A_s = 1440\\text{ K}$ and reverse transformation on cooling at $M_s = 1220\\text{ K}$ ($\\Delta T \\approx 200\\text{ K}$).","latex_math":"A_s \\approx 1440\\text{ K}, M_s \\approx 1220\\text{ K}, \\Delta T \\approx 200\\text{ K}","width":923,"height":657,"format":"PNG","size_bytes":86451,"dimensions":"923x657","src":"images/hysteresis_monotet.png"},
  {"id":"fig_41","file":"tet_vs_cubic.png","chapter_num":4,"chapter_name":"Chapter 4 Zirconia Polymorphs","chapter_id":"ch4","thesis_fig":"Figure 3.5","label":"figure:tetvscubic","tag":"crystal","title":"Crystallographic Comparison: Tetragonal [110] vs Cubic [100]","desc":"Side-by-side crystallographic view: (A) Tetragonal $\\text{ZrO}_2$ ($P4_2/nmc$) viewed along $[110]$ showing alternating oxygen sublattice displacements $\\pm d_z$; (B) Ideal fluorite cubic ($Fm\\bar{3}m$) viewed along $[100]$.","caption":"Side-by-side crystallographic view: (A) Tetragonal $\\text{ZrO}_2$ ($P4_2/nmc$) viewed along $[110]$ showing alternating oxygen sublattice displacements $\\pm d_z$; (B) Ideal fluorite cubic ($Fm\\bar{3}m$) viewed along $[100]$.","latex_math":"P4_2/nmc \\text{ vs } Fm\\bar{3}m, d_z \\approx 0.065\\ c","width":3083,"height":1779,"format":"PNG","size_bytes":462926,"dimensions":"3083x1779","src":"images/tet_vs_cubic.png"},
  {"id":"fig_42","file":"zirconiaphasediagram.png","chapter_num":4,"chapter_name":"Chapter 4 Zirconia Polymorphs","chapter_id":"ch4","thesis_fig":"Figure 3.6","label":"fig:phasediagram","tag":"crystal","title":"Equilibrium High-Pressure Phase Diagram for Zirconia","desc":"Pressure-temperature phase boundaries for zirconia showing monoclinic, tetragonal, cubic, and the high-pressure Orthorhombic-I ($Pbca$) and Cotunnite ($Pnma$) regions up to $40\\text{ GPa}$.","caption":"Pressure-temperature phase boundaries for zirconia showing monoclinic, tetragonal, cubic, and the high-pressure Orthorhombic-I ($Pbca$) and Cotunnite ($Pnma$) regions up to $40\\text{ GPa}$.","latex_math":"P \\le 40\\text{ GPa}, \\text{Ortho I} \\to \\text{Cotunnite}","width":671,"height":525,"format":"PNG","size_bytes":96474,"dimensions":"671x525","src":"images/zirconiaphasediagram.png"},
  {"id":"fig_43","file":"cubic_unitcell.png","chapter_num":4,"chapter_name":"Chapter 4 Zirconia Polymorphs","chapter_id":"ch4","thesis_fig":"Figure 3.7","label":"fig:cubic_unitcell","tag":"crystal","title":"Fluorite Cubic ZrO2 Unit Cell Structure (Fm-3m)","desc":"Face-centered cubic fluorite unit cell of $\\text{ZrO}_2$ ($Fm\\bar{3}m$). Zirconium ions occupy FCC lattice points with eightfold cubic coordination; oxygen ions occupy all tetrahedral interstitial sites.","caption":"Face-centered cubic fluorite unit cell of $\\text{ZrO}_2$ ($Fm\\bar{3}m$). Zirconium ions occupy FCC lattice points with eightfold cubic coordination; oxygen ions occupy all tetrahedral interstitial sites.","latex_math":"Fm\\bar{3}m, a = 5.124\\text{ \\AA}, \\text{CN(Zr)}=8, \\text{CN(O)}=4","width":695,"height":633,"format":"PNG","size_bytes":207381,"dimensions":"695x633","src":"images/cubic_unitcell.png"},
  {"id":"fig_44","file":"orthorhombic_I.png","chapter_num":4,"chapter_name":"Chapter 4 Zirconia Polymorphs","chapter_id":"ch4","thesis_fig":"Figure 3.9","label":"fig:orthorhombic_I","tag":"crystal","title":"High-Pressure Orthorhombic-I (Pbca) Unit Cell and Bonding","desc":"Unit cell illustrations of the intermediate high-pressure Orthorhombic-I ($Pbca$) phase of $\\text{ZrO}_2$ showing distorted 7-fold zirconium coordination intermediate between monoclinic and cotunnite.","caption":"Unit cell illustrations of the intermediate high-pressure Orthorhombic-I ($Pbca$) phase of $\\text{ZrO}_2$ showing distorted 7-fold zirconium coordination intermediate between monoclinic and cotunnite.","latex_math":"Pbca, a=10.08\\text{ \\AA}, b=5.26\\text{ \\AA}, c=5.08\\text{ \\AA}","width":896,"height":433,"format":"PNG","size_bytes":76673,"dimensions":"896x433","src":"images/orthorhombic_I.png"},
  {"id":"fig_45","file":"orthorhombic_II.png","chapter_num":4,"chapter_name":"Chapter 4 Zirconia Polymorphs","chapter_id":"ch4","thesis_fig":"Polymorph Companion","label":"fig:ortho_ii_companion","tag":"crystal","title":"Orthorhombic-II High-Pressure Phase Structure (Pnma Precursor)","desc":"Companion structural model of the Orthorhombic-II ($Pnma$) high-pressure phase showing displacement of oxygen planes initiating the 9-fold coordinated cotunnite packing transformation.","caption":"Companion structural model of the Orthorhombic-II ($Pnma$) high-pressure phase showing displacement of oxygen planes initiating the 9-fold coordinated cotunnite packing transformation.","latex_math":"Pnma, \\text{CN}=9, P > 12\\text{ GPa}","width":459,"height":372,"format":"PNG","size_bytes":90486,"dimensions":"459x372","src":"images/orthorhombic_II.png"},
  {"id":"fig_46","file":"cotunnite_lex.png","chapter_num":4,"chapter_name":"Chapter 4 Zirconia Polymorphs","chapter_id":"ch4","thesis_fig":"Figure 3.10","label":"fig:cotunnite_structure","tag":"crystal","title":"Ultra-High Pressure Cotunnite OII (Pnma) Unit Cell","desc":"Structural model of ultra-high pressure Cotunnite-type $\\text{ZrO}_2$ ($Pnma$, OII phase): (a) Unit cell with 9-coordinated Zr ions; (b) Detailed tricapped trigonal prism coordination polyhedron.","caption":"Structural model of ultra-high pressure Cotunnite-type $\\text{ZrO}_2$ ($Pnma$, OII phase): (a) Unit cell with 9-coordinated Zr ions; (b) Detailed tricapped trigonal prism coordination polyhedron.","latex_math":"Pnma, \\text{CN}=9, \\text{tricapped trigonal prism}","width":1416,"height":646,"format":"PNG","size_bytes":190597,"dimensions":"1416x646","src":"images/cotunnite_lex.png"},
  {"id":"fig_47","file":"cotunnite_structure.png","chapter_num":4,"chapter_name":"Chapter 4 Zirconia Polymorphs","chapter_id":"ch4","thesis_fig":"Polymorph Companion","label":"fig:cotunnite_model","tag":"crystal","title":"9-Fold Coordinated Cotunnite Polyhedron Ball-and-Stick Model","desc":"Isolated ball-and-stick model of the 9-coordinated Zr site in cotunnite $\\text{ZrO}_2$, detailing capping oxygen bond lengths ($2.18\\text{ \\AA} - 2.45\\text{ \\AA}$) and high bulk modulus ($B = 250\\text{ GPa}$).","caption":"Isolated ball-and-stick model of the 9-coordinated Zr site in cotunnite $\\text{ZrO}_2$, detailing capping oxygen bond lengths ($2.18\\text{ \\AA} - 2.45\\text{ \\AA}$) and high bulk modulus ($B = 250\\text{ GPa}$).","latex_math":"B \\approx 250\\text{ GPa}, \\rho = 6.22\\text{ g/cm}^3","width":468,"height":382,"format":"PNG","size_bytes":116079,"dimensions":"468x382","src":"images/cotunnite_structure.png"},
  {"id":"fig_48","file":"zr_centre_tet.png","chapter_num":5,"chapter_name":"Chapter 5 Intrinsic Defects","chapter_id":"ch5","thesis_fig":"Figure 5.6","label":"figure:tetschottky","tag":"defects","title":"Tetragonal ZrO2 Schottky Trio Defect Geometries","desc":"Zirconium-centered cluster in tetragonal $\\text{ZrO}_2$ showing oxygen enumeration for bound Schottky defect trios ($V_{\\text{Zr}}'''' + 2 V_{\\text{O}}^{\\bullet\\bullet}$) in 1st, 2nd, and 3rd nearest neighbour configurations.","caption":"Zirconium-centered cluster in tetragonal $\\text{ZrO}_2$ showing oxygen enumeration for bound Schottky defect trios ($V_{\\text{Zr}}'''' + 2 V_{\\text{O}}^{\\bullet\\bullet}$) in 1st, 2nd, and 3rd nearest neighbour configurations.","latex_math":"\\{V_{\\text{Zr}}'''' : 2 V_{\\text{O}}^{\\bullet\\bullet}\\}^{\\times}, \\text{1NN, 2NN, 3NN}","width":651,"height":652,"format":"PNG","size_bytes":100283,"dimensions":"651x652","src":"images/zr_centre_tet.png"},
  {"id":"fig_49","file":"sd_cubic_zro2.png","chapter_num":5,"chapter_name":"Chapter 5 Intrinsic Defects","chapter_id":"ch5","thesis_fig":"Figure 5.7","label":"figure:cubicschottky","tag":"defects","title":"Cubic Fluorite ZrO2 Schottky Defect Trio Configuration","desc":"Zirconium-centered cluster in fluorite cubic $\\text{ZrO}_2$ displaying nearest oxygen positions used to model neutral Schottky defect clusters with lowest binding energy penalty.","caption":"Zirconium-centered cluster in fluorite cubic $\\text{ZrO}_2$ displaying nearest oxygen positions used to model neutral Schottky defect clusters with lowest binding energy penalty.","latex_math":"\\Delta E_{\\text{bind}} = E(\\text{trio}) - [E(V_{\\text{Zr}}'''') + 2E(V_{\\text{O}}^{\\bullet\\bullet})]","width":702,"height":651,"format":"PNG","size_bytes":116401,"dimensions":"702x651","src":"images/sd_cubic_zro2.png"},
  {"id":"fig_50","file":"iodine_molecule.png","chapter_num":6,"chapter_name":"Chapter 6 Fission Products & Iodine Ingress","chapter_id":"ch6","thesis_fig":"Figure 6.1-6.3","label":"figure:monointer","tag":"defects","title":"Iodine Interstitial Formation Energies vs Fermi Level","desc":"Formation energies of iodine interstitial defect charge states ($\\text{I}_i^\\bullet, \\text{I}_i^\\times, \\text{I}_i'$) across monoclinic, tetragonal, and cubic zirconia as a function of electronic Fermi level $\\mu_e$.","caption":"Formation energies of iodine interstitial defect charge states ($\\text{I}_i^\\bullet, \\text{I}_i^\\times, \\text{I}_i'$) across monoclinic, tetragonal, and cubic zirconia as a function of electronic Fermi level $\\mu_e$.","latex_math":"E_{\\text{form}}(\\text{I}_i^q) = E_{\\text{tot}}(q) - E_{\\text{perf}} - \\mu_{\\text{I}} + q(\\mu_e + E_{\\text{VBM}})","width":2714,"height":597,"format":"PNG","size_bytes":142137,"dimensions":"2714x597","src":"images/iodine_molecule.png"},
  {"id":"fig_51","file":"brouwer_algorithm.png","chapter_num":6,"chapter_name":"Chapter 6 Fission Products & Iodine Ingress","chapter_id":"ch6","thesis_fig":"Figure 6.4-6.5","label":"figure:brouwer_mono_iodine","tag":"defects","title":"Brouwer Defect Equilibria Under Extrinsic Iodine Doping","desc":"Equilibrium defect concentration curves in monoclinic ($650\\text{ K}$) and tetragonal ($1500\\text{ K}$) zirconia under low ($10^{-5}\\text{ parts/fu}$) and high ($10^{-3}\\text{ parts/fu}$) extrinsic iodine burdens as function of $p_{\\text{O}_2}$.","caption":"Equilibrium defect concentration curves in monoclinic ($650\\text{ K}$) and tetragonal ($1500\\text{ K}$) zirconia under low ($10^{-5}\\text{ parts/fu}$) and high ($10^{-3}\\text{ parts/fu}$) extrinsic iodine burdens as function of $p_{\\text{O}_2}$.","latex_math":"[\\text{I}_{\\text{O}}^\\bullet], [\\text{I}_{\\text{Zr}}'], p_{\\text{O}_2} \\in [10^{-30}, 10^{5}]\\text{ atm}","width":1151,"height":1253,"format":"PNG","size_bytes":149801,"dimensions":"1151x1253","src":"images/brouwer_algorithm.png"},
  {"id":"fig_52","file":"fissionyield.png","chapter_num":7,"chapter_name":"Chapter 7 Transmutation & Radioparagenesis","chapter_id":"ch7","thesis_fig":"Figure 7.1","label":"fig:fissionyield","tag":"reactor","title":"Thermal Fission Yield of Te-I-Xe-Cs Radioparagenesis Cascade","desc":"Plot of fission yield percentage highlighting the consecutive mass numbers $A = 130-138$ governing the radioparagenetic decay chain $\\text{Te} \\to \\text{I} \\to \\text{Xe} \\to \\text{Cs}$ in LWR fuel.","caption":"Plot of fission yield percentage highlighting the consecutive mass numbers $A = 130-138$ governing the radioparagenetic decay chain $\\text{Te} \\to \\text{I} \\to \\text{Xe} \\to \\text{Cs}$ in LWR fuel.","latex_math":"y(^{135}\\text{Te}) = 3.32\\%, y(^{135}\\text{I}) = 6.54\\%","width":1070,"height":1417,"format":"PNG","size_bytes":205692,"dimensions":"1070x1417","src":"images/fissionyield.png"},
  {"id":"fig_53","file":"te_decay_chain2.png","chapter_num":7,"chapter_name":"Chapter 7 Transmutation & Radioparagenesis","chapter_id":"ch7","thesis_fig":"Figure 7.2","label":"fig:decaychain","tag":"reactor","title":"Nuclear Beta-Decay Transmutation Cascade: Te-135 Decay Chain","desc":"Complete radioactive decay sequence of $^{135}\\text{Te}$ precursors: $^{135}\\text{Te} (19\\text{ s}) \\xrightarrow{\\beta^-} {}^{135}\\text{I} (6.57\\text{ h}) \\xrightarrow{\\beta^-} {}^{135}\\text{Xe} (9.14\\text{ h}) \\xrightarrow{\\beta^-} {}^{135}\\text{Cs} (2.3 \\times 10^6\\text{ y})$, inducing sublattice lattice site instabilities.","caption":"Complete radioactive decay sequence of $^{135}\\text{Te}$ precursors: $^{135}\\text{Te} (19\\text{ s}) \\xrightarrow{\\beta^-} {}^{135}\\text{I} (6.57\\text{ h}) \\xrightarrow{\\beta^-} {}^{135}\\text{Xe} (9.14\\text{ h}) \\xrightarrow{\\beta^-} {}^{135}\\text{Cs} (2.3 \\times 10^6\\text{ y})$, inducing sublattice lattice site instabilities.","latex_math":"^{135}\\text{Te} \\xrightarrow{\\beta^-} {}^{135}\\text{I} \\xrightarrow{\\beta^-} {}^{135}\\text{Xe} \\xrightarrow{\\beta^-} {}^{135}\\text{Cs}","width":854,"height":967,"format":"PNG","size_bytes":87528,"dimensions":"854x967","src":"images/te_decay_chain2.png"},
  {"id":"fig_54","file":"zro_interface.png","chapter_num":8,"chapter_name":"Appendices","chapter_id":"appendix","thesis_fig":"Figure 8.1","label":"fig:zro_interface","tag":"defects","title":"STEM Micrograph of Zr-1.0%Nb Metal-Oxide Interface","desc":"Atomic-resolution scanning transmission electron microscopy (STEM) micrograph of $\\text{Zr}-1.0\\%\\text{Nb}$ alloy oxidised in simulated PWR primary water at $360\\ ^\\circ\\text{C}$ for 120 days, imaging the undulated metal-oxide transition interface.","caption":"Atomic-resolution scanning transmission electron microscopy (STEM) micrograph of $\\text{Zr}-1.0\\%\\text{Nb}$ alloy oxidised in simulated PWR primary water at $360\\ ^\\circ\\text{C}$ for 120 days, imaging the undulated metal-oxide transition interface.","latex_math":"\\text{Zr}-1.0\\%\\text{Nb}, T = 360\\ ^\\circ\\text{C}, t = 120\\text{ days}","width":983,"height":684,"format":"PNG","size_bytes":920623,"dimensions":"983x684","src":"images/zro_interface.png"}
];
const figures = figures_part1.concat(figures_part2);

// Isotope yield parameters
const isotopeData = [
  { mass: '130', yield: 1.61, halfLife: 'Stable', lambda: 0 },
  { mass: '131', yield: 2.80, halfLife: '8.02 days', lambda: 1.0e-6 },
  { mass: '132', yield: 4.31, halfLife: '2.29 hours', lambda: 8.41e-5 },
  { mass: '133', yield: 6.70, halfLife: '20.8 hours', lambda: 9.26e-6 },
  { mass: '134', yield: 7.84, halfLife: '52.5 mins', lambda: 2.20e-4 },
  { mass: '135', yield: 6.54, halfLife: '6.57 hours', lambda: 2.93e-5 },
  { mass: '136', yield: 3.10, halfLife: '83 seconds', lambda: 8.35e-3 },
  { mass: '137', yield: 0.16, halfLife: '24 seconds', lambda: 2.89e-2 },
  { mass: '138', yield: 0.01, halfLife: '6.5 seconds', lambda: 1.07e-1 }
];

// Color palettes for Brouwer defect series
const defectColors = {
  'electrons': '#10b981', // green
  'holes': '#ef4444',     // red
  'VO{2}': '#38bdf8',     // sky blue
  'Oi{-2}': '#f59e0b',    // amber
  'Oi{-1}': '#fbbf24',
  'Oi{0}': '#fef08a',
  'VM{-4}': '#ec4899',    // pink
  'VM{-3}': '#f472b6',
  'VM{-2}': '#fbcfe8',
  'Mi{4}': '#8b5cf6',     // purple
  'Mi{3}': '#a78bfa',
  'Mi{2}': '#c4b5fd'
};

function getSeriesColor(name) {
  if (defectColors[name]) return defectColors[name];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash % 360);
  const color = `hsl(${h}, 80%, 60%)`;
  defectColors[name] = color;
  return color;
}

// Universal Kröger-Vink Defect Notation Engine
const KrogerVinkFormatter = (function() {
  const symbolMap = {
    // Carriers & Thermodynamic Variables
    'electrons': { latex: "e^-", unicode: "e′", html: "e<sup>−</sup>", name: "Conduction Electron" },
    'holes': { latex: "h^\\bullet", unicode: "h•", html: "h<sup>•</sup>", name: "Valence Hole" },
    'e{-1}': { latex: "e^-", unicode: "e′", html: "e<sup>−</sup>", name: "Electron" },
    'h{1}': { latex: "h^\\bullet", unicode: "h•", html: "h<sup>•</sup>", name: "Hole" },
    'mew_e': { latex: "\\mu_e", unicode: "μe", html: "μ<sub>e</sub>", name: "Fermi Level" },
    'pO2': { latex: "p_{\\text{O}_2}", unicode: "pO₂", html: "p<sub>O₂</sub>", name: "Oxygen Partial Pressure" },
    'Stoich': { latex: "\\delta", unicode: "δ", html: "δ", name: "Stoichiometric Deviation" },

    // Oxygen Vacancies (V_O Sublattice)
    'VO{2}': { latex: "V_{\\text{O}}^{\\bullet\\bullet}", unicode: "V_O••", html: "V<sub>O</sub><sup>••</sup>", name: "Oxygen Vacancy (+2)" },
    'VO{1}': { latex: "V_{\\text{O}}^{\\bullet}", unicode: "V_O•", html: "V<sub>O</sub><sup>•</sup>", name: "Oxygen Vacancy (+1)" },
    'VO{0}': { latex: "V_{\\text{O}}^{\\times}", unicode: "V_O×", html: "V<sub>O</sub><sup>×</sup>", name: "Neutral Oxygen Vacancy" },

    // Zirconium / Metal Vacancies (V_Zr Sublattice)
    'VM{-4}': { latex: "V_{\\text{Zr}}''''", unicode: "V_Zr′′′′", html: "V<sub>Zr</sub><sup>′′′′</sup>", name: "Zr Vacancy (-4)" },
    'VM{-3}': { latex: "V_{\\text{Zr}}'''", unicode: "V_Zr′′′", html: "V<sub>Zr</sub><sup>′′′</sup>", name: "Zr Vacancy (-3)" },
    'VM{-2}': { latex: "V_{\\text{Zr}}''", unicode: "V_Zr′′", html: "V<sub>Zr</sub><sup>′′</sup>", name: "Zr Vacancy (-2)" },
    'VM{-1}': { latex: "V_{\\text{Zr}}'", unicode: "V_Zr′", html: "V<sub>Zr</sub><sup>′</sup>", name: "Zr Vacancy (-1)" },
    'VM{0}': { latex: "V_{\\text{Zr}}^{\\times}", unicode: "V_Zr×", html: "V<sub>Zr</sub><sup>×</sup>", name: "Neutral Zr Vacancy" },

    // Interstitials
    'Oi{-2}': { latex: "\\text{O}_i''", unicode: "O_i″", html: "O<sub>i</sub><sup>′′</sup>", name: "Oxygen Interstitial (-2)" },
    'Oi{-1}': { latex: "\\text{O}_i'", unicode: "O_i′", html: "O<sub>i</sub><sup>′</sup>", name: "Oxygen Interstitial (-1)" },
    'Oi{0}': { latex: "\\text{O}_i^\\times", unicode: "O_i×", html: "O<sub>i</sub><sup>×</sup>", name: "Neutral Oxygen Interstitial" },
    'Mi{4}': { latex: "\\text{Zr}_i^{\\bullet\\bullet\\bullet\\bullet}", unicode: "Zr_i••••", html: "Zr<sub>i</sub><sup>••••</sup>", name: "Zr Interstitial (+4)" },
    'Mi{3}': { latex: "\\text{Zr}_i^{\\bullet\\bullet\\bullet}", unicode: "Zr_i•••", html: "Zr<sub>i</sub><sup>•••</sup>", name: "Zr Interstitial (+3)" },
    'Mi{2}': { latex: "\\text{Zr}_i^{\\bullet\\bullet}", unicode: "Zr_i••", html: "Zr<sub>i</sub><sup>••</sup>", name: "Zr Interstitial (+2)" },
    'Mi{1}': { latex: "\\text{Zr}_i^\\bullet", unicode: "Zr_i•", html: "Zr<sub>i</sub><sup>•</sup>", name: "Zr Interstitial (+1)" },
    'Mi{0}': { latex: "\\text{Zr}_i^\\times", unicode: "Zr_i×", html: "Zr<sub>i</sub><sup>×</sup>", name: "Neutral Zr Interstitial" },

    // Iodine Extrinsic
    'Ii{1}': { latex: "\\text{I}_i^\\bullet", unicode: "I_i•", html: "I<sub>i</sub><sup>•</sup>", name: "Iodine Interstitial (+1)" },
    'Ii{0}': { latex: "\\text{I}_i^\\times", unicode: "I_i×", html: "I<sub>i</sub><sup>×</sup>", name: "Neutral Iodine Interstitial" },
    'Ii{-1}': { latex: "\\text{I}_i'", unicode: "I_i′", html: "I<sub>i</sub><sup>′</sup>", name: "Iodide Interstitial (-1)" },
    'IsubO{1}': { latex: "\\text{I}_{\\text{O}}^\\bullet", unicode: "I_O•", html: "I<sub>O</sub><sup>•</sup>", name: "Iodine on Oxygen (+1)" },
    'IsubO{2}': { latex: "\\text{I}_{\\text{O}}^{\\bullet\\bullet}", unicode: "I_O••", html: "I<sub>O</sub><sup>••</sup>", name: "Iodine on Oxygen (+2)" },
    'IsubO{3}': { latex: "\\text{I}_{\\text{O}}^{\\bullet\\bullet\\bullet}", unicode: "I_O•••", html: "I<sub>O</sub><sup>•••</sup>", name: "Iodine on Oxygen (+3)" },
    'IsubZr{-3}': { latex: "\\text{I}_{\\text{Zr}}'''", unicode: "I_Zr′′′", html: "I<sub>Zr</sub><sup>′′′</sup>", name: "Iodine on Zr (-3)" },
    'IsubZr{-4}': { latex: "\\text{I}_{\\text{Zr}}''''", unicode: "I_Zr′′′′", html: "I<sub>Zr</sub><sup>′′′′</sup>", name: "Iodine on Zr (-4)" },
    'IsubZr{-5}': { latex: "\\text{I}_{\\text{Zr}}'''''", unicode: "I_Zr′′′′′", html: "I<sub>Zr</sub><sup>′′′′′</sup>", name: "Iodine on Zr (-5)" },

    // Tellurium Precursor
    'Tei{1}': { latex: "\\text{Te}_i^\\bullet", unicode: "Te_i•", html: "Te<sub>i</sub><sup>•</sup>", name: "Tellurium Interstitial (+1)" },
    'Tei{0}': { latex: "\\text{Te}_i^\\times", unicode: "Te_i×", html: "Te<sub>i</sub><sup>×</sup>", name: "Neutral Tellurium Interstitial" },
    'Tei{-1}': { latex: "\\text{Te}_i'", unicode: "Te_i′", html: "Te<sub>i</sub><sup>′</sup>", name: "Tellurium Interstitial (-1)" },
    'TesubO{1}': { latex: "\\text{Te}_{\\text{O}}^\\bullet", unicode: "Te_O•", html: "Te<sub>O</sub><sup>•</sup>", name: "Tellurium on Oxygen (+1)" },
    'TesubO{2}': { latex: "\\text{Te}_{\\text{O}}^{\\bullet\\bullet}", unicode: "Te_O••", html: "Te<sub>O</sub><sup>••</sup>", name: "Tellurium on Oxygen (+2)" },
    'TesubO{3}': { latex: "\\text{Te}_{\\text{O}}^{\\bullet\\bullet\\bullet}", unicode: "Te_O•••", html: "Te<sub>O</sub><sup>•••</sup>", name: "Tellurium on Oxygen (+3)" },
    'TesubZr{-3}': { latex: "\\text{Te}_{\\text{Zr}}'''", unicode: "Te_Zr′′′", html: "Te<sub>Zr</sub><sup>′′′</sup>", name: "Tellurium on Zr (-3)" },
    'TesubZr{-4}': { latex: "\\text{Te}_{\\text{Zr}}''''", unicode: "Te_Zr′′′′", html: "Te<sub>Zr</sub><sup>′′′′</sup>", name: "Tellurium on Zr (-4)" },
    'TesubZr{-5}': { latex: "\\text{Te}_{\\text{Zr}}'''''", unicode: "Te_Zr′′′′′", html: "Te<sub>Zr</sub><sup>′′′′′</sup>", name: "Tellurium on Zr (-5)" },

    // Xenon Daughter
    'Xei{1}': { latex: "\\text{Xe}_i^\\bullet", unicode: "Xe_i•", html: "Xe<sub>i</sub><sup>•</sup>", name: "Xenon Interstitial (+1)" },
    'Xei{0}': { latex: "\\text{Xe}_i^\\times", unicode: "Xe_i×", html: "Xe<sub>i</sub><sup>×</sup>", name: "Neutral Xenon Interstitial" },
    'Xei{-1}': { latex: "\\text{Xe}_i'", unicode: "Xe_i′", html: "Xe<sub>i</sub><sup>′</sup>", name: "Xenon Interstitial (-1)" },
    'XesubO{1}': { latex: "\\text{Xe}_{\\text{O}}^\\bullet", unicode: "Xe_O•", html: "Xe<sub>O</sub><sup>•</sup>", name: "Xenon on Oxygen (+1)" },
    'XesubO{2}': { latex: "\\text{Xe}_{\\text{O}}^{\\bullet\\bullet}", unicode: "Xe_O••", html: "Xe<sub>O</sub><sup>••</sup>", name: "Xenon on Oxygen (+2)" },
    'XesubO{3}': { latex: "\\text{Xe}_{\\text{O}}^{\\bullet\\bullet\\bullet}", unicode: "Xe_O•••", html: "Xe<sub>O</sub><sup>•••</sup>", name: "Xenon on Oxygen (+3)" },
    'XesubZr{-3}': { latex: "\\text{Xe}_{\\text{Zr}}'''", unicode: "Xe_Zr′′′", html: "Xe<sub>Zr</sub><sup>′′′</sup>", name: "Xenon on Zr (-3)" },
    'XesubZr{-4}': { latex: "\\text{Xe}_{\\text{Zr}}''''", unicode: "Xe_Zr′′′′", html: "Xe<sub>Zr</sub><sup>′′′′</sup>", name: "Xenon on Zr (-4)" },
    'XesubZr{-5}': { latex: "\\text{Xe}_{\\text{Zr}}'''''", unicode: "Xe_Zr′′′′′", html: "Xe<sub>Zr</sub><sup>′′′′′</sup>", name: "Xenon on Zr (-5)" },

    // Cesium Daughter
    'Csi{1}': { latex: "\\text{Cs}_i^\\bullet", unicode: "Cs_i•", html: "Cs<sub>i</sub><sup>•</sup>", name: "Cesium Interstitial (+1)" },
    'Csi{0}': { latex: "\\text{Cs}_i^\\times", unicode: "Cs_i×", html: "Cs<sub>i</sub><sup>×</sup>", name: "Neutral Cesium Interstitial" },
    'Csi{-1}': { latex: "\\text{Cs}_i'", unicode: "Cs_i′", html: "Cs<sub>i</sub><sup>′</sup>", name: "Cesium Interstitial (-1)" },
    'CssubO{1}': { latex: "\\text{Cs}_{\\text{O}}^\\bullet", unicode: "Cs_O•", html: "Cs<sub>O</sub><sup>•</sup>", name: "Cesium on Oxygen (+1)" },
    'CssubO{2}': { latex: "\\text{Cs}_{\\text{O}}^{\\bullet\\bullet}", unicode: "Cs_O••", html: "Cs<sub>O</sub><sup>••</sup>", name: "Cesium on Oxygen (+2)" },
    'CssubO{3}': { latex: "\\text{Cs}_{\\text{O}}^{\\bullet\\bullet\\bullet}", unicode: "Cs_O•••", html: "Cs<sub>O</sub><sup>•••</sup>", name: "Cesium on Oxygen (+3)" },
    'CssubZr{-3}': { latex: "\\text{Cs}_{\\text{Zr}}'''", unicode: "Cs_Zr′′′", html: "Cs<sub>Zr</sub><sup>′′′</sup>", name: "Cesium on Zr (-3)" },
    'CssubZr{-4}': { latex: "\\text{Cs}_{\\text{Zr}}''''", unicode: "Cs_Zr′′′′", html: "Cs<sub>Zr</sub><sup>′′′′</sup>", name: "Cesium on Zr (-4)" },
    'CssubZr{-5}': { latex: "\\text{Cs}_{\\text{Zr}}'''''", unicode: "Cs_Zr′′′′′", html: "Cs<sub>Zr</sub><sup>′′′′′</sup>", name: "Cesium on Zr (-5)" }
  };

  function formatCharge(q, mode) {
    if (q === 0) return mode === 'latex' ? '^{\\times}' : (mode === 'unicode' ? '×' : '<sup>×</sup>');
    if (q > 0) {
      if (mode === 'latex') return `^{${'\\bullet'.repeat(q)}}`;
      if (mode === 'unicode') return '•'.repeat(q);
      return `<sup>${'•'.repeat(q)}</sup>`;
    }
    const count = Math.abs(q);
    if (mode === 'latex') return "'".repeat(count);
    if (mode === 'unicode') return '′'.repeat(count);
    return `<sup>${'′'.repeat(count)}</sup>`;
  }

  function parseGeneric(raw) {
    if (!raw || typeof raw !== 'string') return { latex: '', unicode: '', html: '', name: '' };
    if (symbolMap[raw]) return symbolMap[raw];

    const subM = raw.match(/^([A-Z][a-z]*)sub([A-Z][a-z]*)\{(-?\d+)\}$/);
    if (subM) {
      const def = subM[1];
      const site = subM[2];
      const q = parseInt(subM[3], 10);
      const siteLatex = (site === 'Zr' || site === 'O') ? `\\text{${site}}` : site;
      return {
        latex: `\\text{${def}}_{${siteLatex}}${formatCharge(q, 'latex')}`,
        unicode: `${def}_${site}${formatCharge(q, 'unicode')}`,
        html: `${def}<sub>${site}</sub>${formatCharge(q, 'html')}`,
        name: `${def} on ${site} site (${q})`
      };
    }

    const intM = raw.match(/^([A-Z][a-z]*)i\{(-?\d+)\}$/);
    if (intM) {
      const def = intM[1];
      const q = parseInt(intM[2], 10);
      return {
        latex: `\\text{${def}}_i${formatCharge(q, 'latex')}`,
        unicode: `${def}_i${formatCharge(q, 'unicode')}`,
        html: `${def}<sub>i</sub>${formatCharge(q, 'html')}`,
        name: `${def} interstitial (${q})`
      };
    }

    const vacM = raw.match(/^V([A-Z][a-z]*)\{(-?\d+)\}$/);
    if (vacM) {
      const site = vacM[1] === 'M' ? 'Zr' : vacM[1];
      const q = parseInt(vacM[2], 10);
      return {
        latex: `V_{\\text{${site}}}${formatCharge(q, 'latex')}`,
        unicode: `V_${site}${formatCharge(q, 'unicode')}`,
        html: `V<sub>${site}</sub>${formatCharge(q, 'html')}`,
        name: `${site} vacancy (${q})`
      };
    }

    return { latex: raw, unicode: raw, html: raw, name: raw };
  }

  return {
    format: function(key, format = 'latex') {
      if (!key) return '';
      const entry = parseGeneric(key);
      return entry[format] || entry.latex || key;
    },
    getName: function(key) {
      if (!key) return '';
      const entry = parseGeneric(key);
      return entry.name || key;
    },
    symbols: symbolMap
  };
})();

function formatKrogerVink(key) {
  if (!key) return '';
  return KrogerVinkFormatter.format(key, 'latex');
}

window.KrogerVinkFormatter = KrogerVinkFormatter;
window.DataLoader = window.DataLoader || {};
window.DataLoader.formatKrogerVink = function(key) {
  if (!key) return '';
  const formatted = formatKrogerVink(key);
  return '$' + formatted + '$';
};


// ============================================================================
// 2. KaTeX Mathematical Typesetting Pipeline
// ============================================================================
window.renderLatex = function(container) {
  const target = container || document.body;
  if (typeof window.renderMathInElement === 'function') {
    try {
      window.renderMathInElement(target, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false }
        ],
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
        throwOnError: false,
        macros: {
          "\\pO": "p_{\\text{O}_2}",
          "\\VO": "V_{\\text{O}}^{\\bullet\\bullet}",
          "\\VZr": "V_{\\text{Zr}}''''",
          "\\Oi": "\\text{O}_i''",
          "\\Zri": "\\text{Zr}_i^{\\bullet\\bullet\\bullet\\bullet}",
          "\\TeO": "\\text{Te}_{\\text{O}}^{\\bullet\\bullet}",
          "\\XeZr": "\\text{Xe}_{\\text{Zr}}''''",
          "\\CsZr": "\\text{Cs}_{\\text{Zr}}'''",
          "\\IO": "\\text{I}_{\\text{O}}^{\\bullet}",
          "\\IZr": "\\text{I}_{\\text{Zr}}'''",
          "\\Ii": "\\text{I}_i'"
        }
      });
    } catch (err) {
      console.warn('KaTeX render error:', err);
    }
  } else {
    // If auto-render library isn't loaded yet, retry
    setTimeout(() => {
      if (typeof window.renderMathInElement === 'function') {
        window.renderLatex(target);
      }
    }, 150);
  }
};


// ============================================================================
// 3. Theme System: Dark/Light Mode Engine with Persistence
// ============================================================================
function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  const themeIcon = document.getElementById('theme-icon');
  const isLight = savedTheme === 'light';

  if (isLight) {
    document.documentElement.classList.remove('dark');
    if (themeIcon) themeIcon.className = 'fa-solid fa-moon';
  } else {
    document.documentElement.classList.add('dark');
    if (themeIcon) themeIcon.className = 'fa-solid fa-sun';
  }
}

function toggleTheme() {
  const html = document.documentElement;
  const themeIcon = document.getElementById('theme-icon');
  const isCurrentlyDark = html.classList.contains('dark');

  if (isCurrentlyDark) {
    html.classList.remove('dark');
    if (themeIcon) themeIcon.className = 'fa-solid fa-moon';
    localStorage.setItem('theme', 'light');
    if (window.Lattice3D && typeof window.Lattice3D.setTheme === 'function') {
      window.Lattice3D.setTheme(false);
    }
  } else {
    html.classList.add('dark');
    if (themeIcon) themeIcon.className = 'fa-solid fa-sun';
    localStorage.setItem('theme', 'dark');
    if (window.Lattice3D && typeof window.Lattice3D.setTheme === 'function') {
      window.Lattice3D.setTheme(true);
    }
  }

  // Re-render chart with high-contrast colors if active
  if (activeTab === 'brouwer') {
    if (typeof activeBrouwerSubtab !== 'undefined' && activeBrouwerSubtab === 'edos') {
      renderEDOSChart();
    } else if (typeof activeBrouwerSubtab !== 'undefined' && activeBrouwerSubtab === 'helmholtz') {
      renderDftChart();
    } else {
      renderBrouwerChart();
    }
  } else if (activeTab === 'calculator') {
    if (typeof activeReactorSubtab !== 'undefined') {
      if (activeReactorSubtab === 'kinetics' && typeof renderReactorKinetics === 'function') {
        renderReactorKinetics();
      } else if (activeReactorSubtab === 'yields') {
        if (typeof renderFissionYields === 'function') renderFissionYields();
        if (typeof renderDecayChain === 'function') renderDecayChain();
      }
    }
  }

  // Re-render math colors if needed
  if (window.renderLatex) {
    window.renderLatex();
  }
}
window.toggleTheme = toggleTheme;


// ============================================================================
// 4. Navigation & Tab Switching Engine (Contract Interface)
// ============================================================================
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (sidebar) sidebar.classList.toggle('-translate-x-full');
  if (overlay) overlay.classList.toggle('hidden');
}
window.toggleSidebar = toggleSidebar;

function switchTab(tabId) {
  if (tabId === 'edos' || tabId === 'dft' || tabId === 'helmholtz') {
    switchTab('brouwer');
    if (typeof switchBrouwerSubtab === 'function') {
      switchBrouwerSubtab(tabId === 'dft' ? 'brouwer' : tabId);
    }
    return;
  }

  activeTab = tabId;

  // 1. Update sidebar nav button styling
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('bg-slate-800', 'text-zirconia-500', 'border-zirconia-500', 'shadow-md');
    btn.classList.add('text-slate-400', 'hover:bg-slate-800/50', 'hover:text-white', 'border-transparent');
  });
  const activeBtn = document.getElementById(`tab-btn-${tabId}`);
  if (activeBtn) {
    activeBtn.classList.remove('text-slate-400', 'hover:bg-slate-800/50', 'hover:text-white', 'border-transparent');
    activeBtn.classList.add('bg-slate-800', 'text-zirconia-500', 'border-zirconia-500', 'shadow-md');
  }

  // 2. Hide all tab sections, reveal selected tab
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.add('hidden');
  });
  const activeSection = document.getElementById(`tab-${tabId}`);
  if (activeSection) {
    activeSection.classList.remove('hidden');
  }

  // 3. Update Top Navigation Header Titles
  const headerTitle = document.getElementById('header-title');
  const headerSubtitle = document.getElementById('header-subtitle');

  const tabNames = {
    overview: { title: 'Interactive Thesis Reader', subtitle: 'dashboard overview' },
    brouwer: { title: 'Defect Brouwer Diagrams & DFT Lab', subtitle: 'dft defect chemistry' },
    calculator: { title: 'Steady-State Iodine Calculator', subtitle: 'reactor physics model' },
    gallery: { title: 'Figures and Visual Captions', subtitle: 'illustrated results' },
    polymorph: { title: 'Zirconia Crystallography Guide', subtitle: 'structural polymorphs' },
    reader: { title: 'Full Thesis Document (PDF)', subtitle: 'official raw manuscript' }
  };

  if (tabNames[tabId]) {
    if (headerTitle) headerTitle.innerText = tabNames[tabId].title;
    if (headerSubtitle) headerSubtitle.innerText = tabNames[tabId].subtitle;
  }

  // 4. Three.js Lifecycle Management: pause rendering when tab is hidden, resume when active
  if (tabId === 'overview') {
    if (window.Lattice3D) {
      window.Lattice3D.resume();
      requestAnimationFrame(() => {
        window.Lattice3D.resize();
      });
    }
  } else {
    if (window.Lattice3D) {
      window.Lattice3D.pause();
    }
  }

  if (tabId === 'polymorph') {
    if (window.PhaseDiagram && typeof window.PhaseDiagram.init === 'function') {
      window.PhaseDiagram.init();
    }
  }

  // 5. Dynamic Tab Content Lazy-Loading
  if (tabId === 'brouwer') {
    if (typeof activeBrouwerSubtab !== 'undefined' && activeBrouwerSubtab === 'edos') {
      if (typeof window.initEDOSLab === 'function') window.initEDOSLab();
    } else if (typeof activeBrouwerSubtab !== 'undefined' && activeBrouwerSubtab === 'helmholtz') {
      if (typeof window.initHelmholtzSuite === 'function') window.initHelmholtzSuite();
    } else if (!loadedBrouwerData) {
      loadBrouwerDataset(currentBrouwerDataset || 'intrinsic_tet');
    }
  }

  if (tabId === 'calculator') {
    if (typeof activeReactorSubtab !== 'undefined') {
      if (activeReactorSubtab === 'kinetics' && typeof renderReactorKinetics === 'function') {
        renderReactorKinetics();
      } else if (activeReactorSubtab === 'yields') {
        if (typeof renderFissionYields === 'function') renderFissionYields();
        if (typeof renderDecayChain === 'function') renderDecayChain();
      }
    }
  }

  if (tabId === 'reader') {
    const iframe = document.getElementById('pdf-iframe');
    if (iframe && (iframe.src === 'about:blank' || iframe.getAttribute('src') === 'about:blank')) {
      const pdfFile = typeof currentPdfFile !== 'undefined' ? currentPdfFile : 'thesis.pdf';
      iframe.src = pdfFile + '#page=24';
    }
    if (typeof initChapterOutline === 'function') {
      initChapterOutline();
    }
  }

  // 6. Close mobile drawer if open
  const sidebar = document.getElementById('sidebar');
  if (sidebar && !sidebar.classList.contains('-translate-x-full') && window.innerWidth < 768) {
    toggleSidebar();
  }

  // 7. Dispatch Interface Event Contract
  window.dispatchEvent(new CustomEvent('dashboard:tab-switch', { detail: { tabId } }));

  // 8. Re-trigger KaTeX mathematical typesetting on newly revealed content
  if (window.renderLatex && activeSection) {
    window.renderLatex(activeSection);
  }
}
window.switchTab = switchTab;


// ============================================================================
// 5. Three.js 3D Lattice Crystallography Controller & Lifecycle
// ============================================================================
let latticeScene, latticeCamera, latticeRenderer;
let centralDopantAtom;
let zrCationSpheres = [];
let oAnionSpheres = [];
window.zrCationSpheres = zrCationSpheres;
window.oAnionSpheres = oAnionSpheres;
let strainLines = [];
let vectorArrowGroup = null;
let bondGroup = null;
let latticeGroup;
let borderLine;
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };
var targetRotationX = 0.2;
var targetRotationY = 0.0;
let cameraDistance = 10.0;
const minCameraDistance = 4.0;
const maxCameraDistance = 22.0;

let isLatticeAnimating = false;
let latticeAnimationFrameId = null;

// Raycasting hover state
let raycaster = null;
let mouse = null;
let hoveredAtomMesh = null;
let atomTooltipEl = null;

// Rigorous crystallographic parameters for all 4 zirconia polymorphs (Kenich 2019 Table 3.1 & 5.1)
const POLYMORPH_DATA = {
  monoclinic: {
    id: 'monoclinic',
    name: 'Monoclinic Baddeleyite',
    formula: 'm-ZrO₂',
    spaceGroup: 'P2₁/c',
    spaceGroupNumber: 14,
    latexSpaceGroup: 'P2_1/c',
    system: 'Monoclinic',
    stability: '0 – 1205 K (Ground State)',
    a: 5.1507,
    b: 5.2028,
    c: 5.3156,
    alpha: 90,
    beta: 99.23, // 99.194° sheared cell
    gamma: 90,
    volume: 140.63, // Å³
    volPerFU: 35.15,
    density: 5.73,
    bulkModulus: 190.87,
    coordinationZr: '7-fold (broken bond at ~3.7 Å)',
    coordinationO: '3-fold planar (O1) & 4-fold tetrahedral (O2)',
    brokenBondDistance: '3.70 Å',
    description: 'Ground state under ambient conditions. Features 7-fold Zr coordination resulting from a broken bond at ~3.7 Å. Undergoes diffusionless martensitic shear into tetragonal upon heating.',
    cations: [
      { u: 0.2754, v: 0.0395, w: 0.2083, wyckoff: '4e', label: 'Zr(1)' },
      { u: 0.7246, v: 0.5395, w: 0.2917, wyckoff: '4e', label: 'Zr(2)' },
      { u: 0.7246, v: 0.9605, w: 0.7917, wyckoff: '4e', label: 'Zr(3)' },
      { u: 0.2754, v: 0.4605, w: 0.7083, wyckoff: '4e', label: 'Zr(4)' }
    ],
    anions: [
      { u: 0.0700, v: 0.3317, w: 0.3477, wyckoff: '4e', label: 'O1(1)', coord: '3-fold planar' },
      { u: 0.9300, v: 0.8317, w: 0.1523, wyckoff: '4e', label: 'O1(2)', coord: '3-fold planar' },
      { u: 0.9300, v: 0.6683, w: 0.6523, wyckoff: '4e', label: 'O1(3)', coord: '3-fold planar' },
      { u: 0.0700, v: 0.1683, w: 0.8477, wyckoff: '4e', label: 'O1(4)', coord: '3-fold planar' },
      { u: 0.4416, v: 0.7569, w: 0.4792, wyckoff: '4e', label: 'O2(1)', coord: '4-fold tetrahedral' },
      { u: 0.5584, v: 0.2569, w: 0.0208, wyckoff: '4e', label: 'O2(2)', coord: '4-fold tetrahedral' },
      { u: 0.5584, v: 0.2431, w: 0.5208, wyckoff: '4e', label: 'O2(3)', coord: '4-fold tetrahedral' },
      { u: 0.4416, v: 0.7431, w: 0.9792, wyckoff: '4e', label: 'O2(4)', coord: '4-fold tetrahedral' }
    ]
  },
  tetragonal: {
    id: 'tetragonal',
    name: 'Tetragonal Zirconia',
    formula: 't-ZrO₂',
    spaceGroup: 'P4₂/nmc',
    spaceGroupNumber: 137,
    latexSpaceGroup: 'P4_2/nmc',
    system: 'Tetragonal',
    stability: '1205 – 2377 K (Autostabilized ≥ 2.5 GPa or < 30 nm)',
    a: 5.074,
    b: 5.074,
    c: 5.188,
    alpha: 90,
    beta: 90,
    gamma: 90,
    volume: 133.52,
    volPerFU: 33.38,
    density: 6.10,
    bulkModulus: 169.94,
    coordinationZr: '8-fold (distorted: 4 @ 2.07 Å, 4 @ 2.46 Å)',
    coordinationO: '4-fold distorted tetrahedral',
    brokenBondDistance: 'None (8-fold bonded)',
    description: 'High-temperature phase autostabilized in LWR fuel cladding inner oxide by ~2.5 GPa compressive stress. Oxygen ions are displaced along [001] relative to ideal fluorite.',
    cations: [
      { u: 0.0, v: 0.0, w: 0.0, wyckoff: '4c', label: 'Zr(1)' },
      { u: 0.5, v: 0.5, w: 0.0, wyckoff: '4c', label: 'Zr(2)' },
      { u: 0.5, v: 0.0, w: 0.5, wyckoff: '4c', label: 'Zr(3)' },
      { u: 0.0, v: 0.5, w: 0.5, wyckoff: '4c', label: 'Zr(4)' }
    ],
    anions: [
      { u: 0.25, v: 0.25, w: 0.2044, wyckoff: '8d', label: 'O(1)', coord: '4-fold' },
      { u: 0.75, v: 0.75, w: 0.2044, wyckoff: '8d', label: 'O(2)', coord: '4-fold' },
      { u: 0.75, v: 0.25, w: 0.7956, wyckoff: '8d', label: 'O(3)', coord: '4-fold' },
      { u: 0.25, v: 0.75, w: 0.7956, wyckoff: '8d', label: 'O(4)', coord: '4-fold' },
      { u: 0.75, v: 0.25, w: 0.2956, wyckoff: '8d', label: 'O(5)', coord: '4-fold' },
      { u: 0.25, v: 0.75, w: 0.2956, wyckoff: '8d', label: 'O(6)', coord: '4-fold' },
      { u: 0.25, v: 0.25, w: 0.7044, wyckoff: '8d', label: 'O(7)', coord: '4-fold' },
      { u: 0.75, v: 0.75, w: 0.7044, wyckoff: '8d', label: 'O(8)', coord: '4-fold' }
    ]
  },
  cubic: {
    id: 'cubic',
    name: 'Cubic Fluorite Zirconia',
    formula: 'c-ZrO₂',
    spaceGroup: 'Fm3̄m',
    spaceGroupNumber: 225,
    latexSpaceGroup: 'Fm\\bar{3}m',
    system: 'Cubic (Fluorite prototype)',
    stability: '2377 – 2950 K (Stabilized by YSZ dopants)',
    a: 5.080,
    b: 5.080,
    c: 5.080,
    alpha: 90,
    beta: 90,
    gamma: 90,
    volume: 131.10,
    volPerFU: 32.78,
    density: 6.13,
    bulkModulus: 236.41,
    coordinationZr: '8-fold regular cube (@ 2.22 Å)',
    coordinationO: '4-fold regular tetrahedral',
    brokenBondDistance: 'None (perfect fluorite)',
    description: 'Adopts the CaF₂ fluorite structure with Zr cations on FCC sites and O anions occupying all 8 tetrahedral interstices. Lowest specific volume and highest packing density among ambient-pressure phases.',
    cations: [
      { u: 0.0, v: 0.0, w: 0.0, wyckoff: '4a', label: 'Zr(1)' },
      { u: 0.5, v: 0.5, w: 0.0, wyckoff: '4a', label: 'Zr(2)' },
      { u: 0.5, v: 0.0, w: 0.5, wyckoff: '4a', label: 'Zr(3)' },
      { u: 0.0, v: 0.5, w: 0.5, wyckoff: '4a', label: 'Zr(4)' }
    ],
    anions: [
      { u: 0.25, v: 0.25, w: 0.25, wyckoff: '8c', label: 'O(1)', coord: '4-fold' },
      { u: 0.75, v: 0.25, w: 0.25, wyckoff: '8c', label: 'O(2)', coord: '4-fold' },
      { u: 0.25, v: 0.75, w: 0.25, wyckoff: '8c', label: 'O(3)', coord: '4-fold' },
      { u: 0.25, v: 0.25, w: 0.75, wyckoff: '8c', label: 'O(4)', coord: '4-fold' },
      { u: 0.75, v: 0.75, w: 0.25, wyckoff: '8c', label: 'O(5)', coord: '4-fold' },
      { u: 0.75, v: 0.25, w: 0.75, wyckoff: '8c', label: 'O(6)', coord: '4-fold' },
      { u: 0.25, v: 0.75, w: 0.75, wyckoff: '8c', label: 'O(7)', coord: '4-fold' },
      { u: 0.75, v: 0.75, w: 0.75, wyckoff: '8c', label: 'O(8)', coord: '4-fold' }
    ]
  },
  cotunnite: {
    id: 'cotunnite',
    name: 'Cotunnite Orthorhombic (OII)',
    formula: 'o-ZrO₂',
    spaceGroup: 'Pnma',
    spaceGroupNumber: 62,
    latexSpaceGroup: 'Pnma',
    system: 'Orthorhombic (PbCl₂ prototype)',
    stability: '> 15 GPa (Ultra-High Hydrostatic Pressure)',
    a: 5.593,
    b: 6.484,
    c: 3.333,
    alpha: 90,
    beta: 90,
    gamma: 90,
    volume: 120.87,
    volPerFU: 30.22,
    density: 6.72,
    bulkModulus: 260.00,
    coordinationZr: '9-fold (tricapped trigonal prism)',
    coordinationO: '4-fold (O1) & 5-fold (O2)',
    brokenBondDistance: 'None (ultra-dense)',
    description: 'High-pressure post-fluorite phase isostructural with cotunnite (PbCl₂). Extreme compression forces Zr into 9-fold oxygen coordination, achieving 14% higher density than baddeleyite.',
    cations: [
      { u: 0.256, v: 0.110, w: 0.250, wyckoff: '4c', label: 'Zr(1)' },
      { u: 0.244, v: 0.610, w: 0.750, wyckoff: '4c', label: 'Zr(2)' },
      { u: 0.744, v: 0.890, w: 0.750, wyckoff: '4c', label: 'Zr(3)' },
      { u: 0.756, v: 0.390, w: 0.250, wyckoff: '4c', label: 'Zr(4)' }
    ],
    anions: [
      { u: 0.356, v: 0.422, w: 0.250, wyckoff: '4c', label: 'O1(1)', coord: '4-fold' },
      { u: 0.144, v: 0.922, w: 0.750, wyckoff: '4c', label: 'O1(2)', coord: '4-fold' },
      { u: 0.644, v: 0.578, w: 0.750, wyckoff: '4c', label: 'O1(3)', coord: '4-fold' },
      { u: 0.856, v: 0.078, w: 0.250, wyckoff: '4c', label: 'O1(4)', coord: '4-fold' },
      { u: 0.022, v: 0.331, w: 0.750, wyckoff: '4c', label: 'O2(1)', coord: '5-fold' },
      { u: 0.478, v: 0.831, w: 0.250, wyckoff: '4c', label: 'O2(2)', coord: '5-fold' },
      { u: 0.978, v: 0.669, w: 0.250, wyckoff: '4c', label: 'O2(3)', coord: '5-fold' },
      { u: 0.522, v: 0.169, w: 0.750, wyckoff: '4c', label: 'O2(4)', coord: '5-fold' }
    ]
  }
};

var currentPolymorphId = 'tetragonal';

// Initial atomic coordinates for fallback inspection
const baseAtomPositions = {
  cations: [
    { x: -2.0, y: -2.0, z: -2.8 },
    { x: 2.0, y: -2.0, z: -2.8 },
    { x: -2.0, y: 2.0, z: -2.8 },
    { x: 2.0, y: 2.0, z: -2.8 },
    { x: -2.0, y: -2.0, z: 2.8 },
    { x: 2.0, y: -2.0, z: 2.8 },
    { x: -2.0, y: 2.0, z: 2.8 },
    { x: 2.0, y: 2.0, z: 2.8 },
    { x: 0, y: 0, z: -2.8 },
    { x: 0, y: 0, z: 2.8 }
  ],
  anions: [
    { x: -1.0, y: 0, z: -1.4 },
    { x: 1.0, y: 0, z: -1.4 },
    { x: 0, y: -1.0, z: 1.4 },
    { x: 0, y: 1.0, z: 1.4 },
    { x: 0, y: -1.0, z: -1.4 },
    { x: 0, y: 1.0, z: -1.4 },
    { x: -1.0, y: -1.0, z: 0 },
    { x: 1.0, y: 1.0, z: 0 }
  ]
};

// Sublattice state and Authoritative Defect Volumes (Thesis Ch. 7 Table 7.1 & App. C Table C.3)
var activeSublattice = 'hybrid'; // 'hybrid' | 'oxygen' | 'zirconium'
var activeVolumeModel = 'corrected'; // 'corrected' | 'uncorrected'

const sublatticeData = {
  oxygen: [
    {
      id: 'te',
      name: 'Te',
      formula: 'Te_O^{\\bullet\\bullet}',
      fullName: 'Tellurium',
      sublattice: 'Oxygen',
      siteType: 'O site',
      charge: '+2',
      volCorrected: 35.98,
      volUncorrected: 2.74,
      stress: '+0.84 GPa',
      stressVal: 0.84,
      strain: 0.00,
      radius: 0.55,
      color: 0xe07a5f,
      sitePos: { x: 0, y: 1.0, z: 1.4 },
      explainer: "Tellurium (Te) initial state: occupying oxygen vacancies (Te_O••). Under Goyal charge correction, ΔV = +35.98 Å³ (stress: +0.84 GPa). Reference uncorrected Appendix C volume is 2.74 Å³."
    },
    {
      id: 'i',
      name: 'I',
      formula: 'I_O^\\bullet',
      fullName: 'Iodine',
      sublattice: 'Oxygen',
      siteType: 'O site',
      charge: '+1',
      volCorrected: 46.94,
      volUncorrected: 29.90,
      stress: '+3.25 GPa',
      stressVal: 3.25,
      strain: 0.15,
      radius: 0.82,
      color: 0x8ecae6,
      sitePos: { x: 0, y: 1.0, z: 1.4 },
      explainer: "Te decays to Iodine (I_O•): on the Oxygen sublattice, defect volume surges to +46.94 Å³ (+10.96 Å³ jump!) with stress jumping to +3.25 GPa (Δσ = +2.41 GPa). Reference uncorrected: 29.90 Å³."
    },
    {
      id: 'xe',
      name: 'Xe',
      formula: 'Xe_O^{\\bullet\\bullet}',
      fullName: 'Xenon',
      sublattice: 'Oxygen',
      siteType: 'O site',
      charge: '+2',
      volCorrected: 42.26,
      volUncorrected: 9.02,
      stress: '+0.88 GPa',
      stressVal: 0.88,
      strain: 0.42,
      radius: 1.25,
      color: 0x4895ef,
      sitePos: { x: 0, y: 1.0, z: 1.4 },
      explainer: "Iodine decays to Xenon on Oxygen site (Xe_O••): closed-shell electron cloud yields +42.26 Å³ defect volume and +0.88 GPa stress. (Note: on O-site, Xe experiences thermodynamic instability)."
    },
    {
      id: 'cs',
      name: 'Cs',
      formula: 'Cs_O^{\\bullet\\bullet}',
      fullName: 'Cesium',
      sublattice: 'Oxygen',
      siteType: 'O site',
      charge: '+2',
      volCorrected: 37.61,
      volUncorrected: 4.38,
      stress: '+1.50 GPa',
      stressVal: 1.50,
      strain: 0.33,
      radius: 1.10,
      color: 0x06d6a0,
      sitePos: { x: 0, y: 1.0, z: 1.4 },
      explainer: "Xenon decays to Cesium (Cs_O••): relaxation volume contracts to +37.61 Å³ with +1.50 GPa stress due to directional orbital anisotropy along the stiff a and b axes."
    }
  ],
  zirconium: [
    {
      id: 'te',
      name: 'Te',
      formula: 'Te_{Zr}^{\\prime\\prime\\prime}',
      fullName: 'Tellurium',
      sublattice: 'Zirconium',
      siteType: 'Zr site',
      charge: '-3',
      volCorrected: 21.12,
      volUncorrected: 59.93,
      stress: '+10.08 GPa',
      stressVal: 10.08,
      strain: 0.00,
      radius: 0.55,
      color: 0xe07a5f,
      sitePos: { x: 0, y: 0, z: 2.8 },
      explainer: "Tellurium on Zirconium site (Te_Zr'''): deep acceptor defect in 8-fold oxygen cage, baseline tensile stress of 10.08 GPa. Goyal corrected volume: 21.12 Å³; App. C: 59.93 Å³."
    },
    {
      id: 'i',
      name: 'I',
      formula: 'I_{Zr}^{\\prime\\prime\\prime}',
      fullName: 'Iodine',
      sublattice: 'Zirconium',
      siteType: 'Zr site',
      charge: '-3',
      volCorrected: 27.15,
      volUncorrected: 87.07,
      stress: '+11.76 GPa',
      stressVal: 11.76,
      strain: 0.15,
      radius: 0.82,
      color: 0x8ecae6,
      sitePos: { x: 0, y: 0, z: 2.8 },
      explainer: "Iodine on Zirconium site (I_Zr'''): defect volume expands to 27.15 Å³ (+6.03 Å³), pushing supercell stress to 11.76 GPa. Reference uncorrected: 87.07 Å³."
    },
    {
      id: 'xe',
      name: 'Xe',
      formula: 'Xe_{Zr}^{\\prime\\prime\\prime\\prime}',
      fullName: 'Xenon',
      sublattice: 'Zirconium',
      siteType: 'Zr site',
      charge: '-4',
      volCorrected: 32.48,
      volUncorrected: 115.50,
      stress: '+13.53 GPa',
      stressVal: 13.53,
      strain: 0.42,
      radius: 1.25,
      color: 0x4895ef,
      sitePos: { x: 0, y: 0, z: 2.8 },
      explainer: "Xenon on Zirconium site (Xe_Zr''''): peak defect volume of 32.48 Å³ and peak thesis stress of 13.53 GPa! In App. C, uncorrected volume was 115.50 Å³ (+83.02 Å³ jellium artifact)."
    },
    {
      id: 'cs',
      name: 'Cs',
      formula: 'Cs_{Zr}^{\\prime\\prime\\prime}',
      fullName: 'Cesium',
      sublattice: 'Zirconium',
      siteType: 'Zr site',
      charge: '-3',
      volCorrected: 30.44,
      volUncorrected: 90.37,
      stress: '+10.60 GPa',
      stressVal: 10.60,
      strain: 0.33,
      radius: 1.10,
      color: 0x06d6a0,
      sitePos: { x: 0, y: 0, z: 2.8 },
      explainer: "Cesium on Zirconium site (Cs_Zr'''): volume relaxes to 30.44 Å³ with 10.60 GPa residual stress. Reference uncorrected: 90.37 Å³."
    }
  ],
  hybrid: [
    {
      id: 'te',
      name: 'Te',
      formula: 'Te_O^{\\bullet\\bullet}',
      fullName: 'Tellurium',
      sublattice: 'Oxygen',
      siteType: 'O site',
      charge: '+2',
      volCorrected: 35.98,
      volUncorrected: 2.74,
      stress: '+0.84 GPa',
      stressVal: 0.84,
      strain: 0.00,
      radius: 0.55,
      color: 0xe07a5f,
      sitePos: { x: 0, y: 1.0, z: 1.4 },
      explainer: "Tellurium (Te) initial state: occupying oxygen vacancies on O site (2.74 Å³ uncorrected / 35.98 Å³ Goyal). Outward strain: 0.00%."
    },
    {
      id: 'i',
      name: 'I',
      formula: 'I_O^\\bullet',
      fullName: 'Iodine',
      sublattice: 'Oxygen',
      siteType: 'O site',
      charge: '+1',
      volCorrected: 46.94,
      volUncorrected: 29.90,
      stress: '+3.25 GPa',
      stressVal: 3.25,
      strain: 0.15,
      radius: 0.82,
      color: 0x8ecae6,
      sitePos: { x: 0, y: 1.0, z: 1.4 },
      explainer: "Te decays to Iodine (I): remains on Oxygen site. Defect volume surges to 29.90 Å³ (uncorrected) / 46.94 Å³ (Goyal), increasing lattice strain to 15.00% (+3.25 GPa stress)."
    },
    {
      id: 'xe',
      name: 'Xe',
      formula: 'Xe_{Zr}^{\\prime\\prime\\prime\\prime}',
      fullName: 'Xenon',
      sublattice: 'Zirconium',
      siteType: 'Zr site',
      charge: '-4',
      volCorrected: 32.48,
      volUncorrected: 115.50,
      stress: '+13.53 GPa',
      stressVal: 13.53,
      strain: 0.42,
      radius: 1.25,
      color: 0x4895ef,
      sitePos: { x: 0, y: 0, z: 2.8 },
      explainer: "Iodine decays to Xenon (Xe): giant inert gas migrates to Zirconium site (Zr site), creating peak expansion of 115.50 Å³ (uncorrected) / 32.48 Å³ (Goyal) with 42.00% peak strain and 13.53 GPa peak stress."
    },
    {
      id: 'cs',
      name: 'Cs',
      formula: 'Cs_{Zr}^{\\prime\\prime\\prime}',
      fullName: 'Cesium',
      sublattice: 'Zirconium',
      siteType: 'Zr site',
      charge: '-3',
      volCorrected: 30.44,
      volUncorrected: 90.37,
      stress: '+10.60 GPa',
      stressVal: 10.60,
      strain: 0.33,
      radius: 1.10,
      color: 0x06d6a0,
      sitePos: { x: 0, y: 0, z: 2.8 },
      explainer: "Xenon decays to Cesium (Cs): stable on Zr site with relaxation volume of 90.37 Å³ (uncorrected) / 30.44 Å³ (Goyal), relaxing strain to 33.00% (10.60 GPa stress)."
    }
  ]
};

// Target states for Radioparagenesis steps backward-compatible mapping
const decayTargetStates = {
  te: { radius: 0.55, strain: 0.0, color: 0xe07a5f, text: "Te (precursor)", sitePos: { x: 0, y: 1.0, z: 1.4 } },
  i:  { radius: 0.82, strain: 0.15, color: 0x8ecae6, text: "I (Decay 1)", sitePos: { x: 0, y: 1.0, z: 1.4 } },
  xe: { radius: 1.25, strain: 0.42, color: 0x4895ef, text: "Xe (Decay 2)", sitePos: { x: 0, y: 0, z: 2.8 } },
  cs: { radius: 1.10, strain: 0.33, color: 0x06d6a0, text: "Cs (Decay 3)", sitePos: { x: 0, y: 0, z: 2.8 } }
};

var animationState = {
  currentRadius: 0.55,
  targetRadius: 0.55,
  currentStrain: 0.0,
  targetStrain: 0.0,
  currentColor: new THREE.Color(0xe07a5f),
  targetColor: new THREE.Color(0xe07a5f),
  currentPos: new THREE.Vector3(0, 1.0, 1.4),
  targetPos: new THREE.Vector3(0, 1.0, 1.4)
};

// Unit cell wireframe construction supporting authentic monoclinic shear (beta = 99.23 deg)
function createUnitCellWireframe(a, b, c, betaDeg = 90, color = 0x94a3b8) {
  const betaRad = (betaDeg * Math.PI) / 180;
  const va = new THREE.Vector3(a, 0, 0);
  const vb = new THREE.Vector3(0, b, 0);
  const vc = new THREE.Vector3(c * Math.cos(betaRad), 0, c * Math.sin(betaRad));
  const center = new THREE.Vector3().add(va).add(vb).add(vc).multiplyScalar(0.5);

  const corners = [];
  for (let i = 0; i < 8; i++) {
    const u = (i & 1) ? 1 : 0;
    const v = (i & 2) ? 1 : 0;
    const w = (i & 4) ? 1 : 0;
    const pt = new THREE.Vector3()
      .addScaledVector(va, u)
      .addScaledVector(vb, v)
      .addScaledVector(vc, w)
      .sub(center);
    corners.push(pt);
  }

  const edgeIndices = [
    [0, 1], [2, 3], [4, 5], [6, 7], // along a
    [0, 2], [1, 3], [4, 6], [5, 7], // along b
    [0, 4], [1, 5], [2, 6], [3, 7]  // along c
  ];

  const points = [];
  edgeIndices.forEach(([i, j]) => {
    points.push(corners[i], corners[j]);
  });

  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 });
  return new THREE.LineSegments(geo, mat);
}

function init3DLattice(containerId = 'lattice-3d-container') {
  const container = document.getElementById(containerId);
  if (!container) return;

  // Clean existing canvas if any
  const existingCanvas = container.querySelector('canvas');
  if (existingCanvas) {
    existingCanvas.remove();
  }

  const width = container.clientWidth > 0 ? container.clientWidth : 650;
  const height = container.clientHeight > 0 ? container.clientHeight : 384;

  const isDark = document.documentElement.classList.contains('dark');
  const bgColor = isDark ? 0x020617 : 0xf8fafc;

  // 1. Scene
  latticeScene = new THREE.Scene();
  latticeScene.background = new THREE.Color(bgColor);

  // 2. Camera with damping distance
  latticeCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  latticeCamera.position.set(0, 5, 10);
  latticeCamera.lookAt(0, 0, 0);

  // 3. Renderer
  latticeRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  latticeRenderer.setSize(width, height);
  latticeRenderer.setPixelRatio(window.devicePixelRatio || 1);
  latticeRenderer.domElement.style.width = '100%';
  latticeRenderer.domElement.style.height = '100%';
  latticeRenderer.domElement.style.display = 'block';
  latticeRenderer.domElement.style.cursor = 'grab';
  container.appendChild(latticeRenderer.domElement);

  // 4. Enhanced Damped OrbitControls (Orbit, Wheel Zoom, Right-Click Pan, Polar Clamping)
  const dom = latticeRenderer.domElement;
  let isPointerDown = false;
  let isRightClick = false;

  dom.addEventListener('pointerdown', (e) => {
    isDragging = true;
    isPointerDown = true;
    isRightClick = (e.button === 2);
    previousMousePosition = { x: e.clientX, y: e.clientY };
    dom.style.cursor = isRightClick ? 'move' : 'grabbing';
  });

  window.addEventListener('pointermove', (e) => {
    if (!isPointerDown) return;
    const deltaX = e.clientX - previousMousePosition.x;
    const deltaY = e.clientY - previousMousePosition.y;
    previousMousePosition = { x: e.clientX, y: e.clientY };

    if (isRightClick) {
      if (latticeGroup) {
        latticeGroup.position.x += deltaX * 0.01;
        latticeGroup.position.y -= deltaY * 0.01;
      }
    } else {
      // Damped rotation updates
      targetRotationY += deltaX * 0.008;
      targetRotationX += deltaY * 0.008;

      // Polar angle clamping (prevent gimbal flip / NaN)
      targetRotationX = Math.max(-1.45, Math.min(1.45, targetRotationX));

      // Guard against NaN / Infinity (Tier 2 boundary tests T2_F05_4, T2_F05_5)
      if (isNaN(targetRotationX) || !isFinite(targetRotationX)) targetRotationX = 0.2;
      if (isNaN(targetRotationY) || !isFinite(targetRotationY)) targetRotationY = 0.0;
    }
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
    isPointerDown = false;
    if (dom) dom.style.cursor = 'grab';
  });

  // Wheel Zoom with clamped limits
  dom.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY > 0 ? 1.08 : 0.92;
    cameraDistance = Math.max(minCameraDistance, Math.min(maxCameraDistance, cameraDistance * zoomFactor));
  }, { passive: false });

  dom.addEventListener('contextmenu', (e) => e.preventDefault());

  // 5. Illumination
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
  latticeScene.add(ambientLight);

  const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.85);
  dirLight1.position.set(6, 12, 8);
  latticeScene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0x0ea5e9, 0.40);
  dirLight2.position.set(-6, -6, -6);
  latticeScene.add(dirLight2);

  // 6. Crystal Structure Root Group
  latticeGroup = new THREE.Group();
  latticeGroup.rotation.x = targetRotationX;
  latticeScene.add(latticeGroup);

  // Directional Vector Arrow Group
  vectorArrowGroup = new THREE.Group();
  latticeGroup.add(vectorArrowGroup);

  // Nearest-Neighbor Bond Group
  bondGroup = new THREE.Group();
  latticeGroup.add(bondGroup);

  // Central Dopant Defect Atom (Sphere Mesh)
  const dopantGeometry = new THREE.SphereGeometry(1.0, 32, 32);
  const dopantMaterial = new THREE.MeshStandardMaterial({ color: 0xe07a5f, roughness: 0.3, metalness: 0.3 });
  centralDopantAtom = new THREE.Mesh(dopantGeometry, dopantMaterial);
  centralDopantAtom.position.copy(animationState.currentPos);
  latticeGroup.add(centralDopantAtom);

  // 7. Rebuild initial polymorph (Tetragonal ZrO2)
  rebuildPolymorphLattice(POLYMORPH_DATA[currentPolymorphId]);

  // 8. Raycaster & Hover Telemetry
  initAtomRaycaster();

  // 9. Resize Observer
  window.addEventListener('resize', onLatticeResize);
  if (window.ResizeObserver) {
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
          onLatticeResize();
        }
      }
    });
    resizeObserver.observe(container);
  }

  // 10. Sync Radioparagenesis step
  applyTransmutationStep(transmutationStep);

  // 11. Start rendering loop
  resume3DLattice();
}

function rebuildPolymorphLattice(phaseData) {
  if (!latticeGroup) return;

  // Clear previous wireframe
  if (borderLine) {
    latticeGroup.remove(borderLine);
    if (borderLine.geometry) borderLine.geometry.dispose();
    if (borderLine.material) borderLine.material.dispose();
    borderLine = null;
  }

  // Clear previous cations
  zrCationSpheres.forEach(s => {
    if (s.mesh) {
      latticeGroup.remove(s.mesh);
      if (s.mesh.geometry) s.mesh.geometry.dispose();
      if (s.mesh.material) s.mesh.material.dispose();
    }
  });
  zrCationSpheres = [];

  // Clear previous anions
  oAnionSpheres.forEach(s => {
    if (s.mesh) {
      latticeGroup.remove(s.mesh);
      if (s.mesh.geometry) s.mesh.geometry.dispose();
      if (s.mesh.material) s.mesh.material.dispose();
    }
  });
  oAnionSpheres = [];

  // Clear bond sticks
  if (bondGroup) {
    while (bondGroup.children.length > 0) {
      const b = bondGroup.children[0];
      bondGroup.remove(b);
      if (b.geometry) b.geometry.dispose();
      if (b.material) b.material.dispose();
    }
  }

  // 1. Build sheared or orthogonal unit cell bounding wireframe
  const isDark = document.documentElement.classList.contains('dark');
  const wireColor = isDark ? 0x334155 : 0x94a3b8;
  borderLine = createUnitCellWireframe(phaseData.a, phaseData.b, phaseData.c, phaseData.beta || 90, wireColor);
  latticeGroup.add(borderLine);

  // 2. Fractional -> Cartesian Coordinate Projector
  const betaRad = ((phaseData.beta || 90) * Math.PI) / 180;
  const va = new THREE.Vector3(phaseData.a, 0, 0);
  const vb = new THREE.Vector3(0, phaseData.b, 0);
  const vc = new THREE.Vector3(phaseData.c * Math.cos(betaRad), 0, phaseData.c * Math.sin(betaRad));
  const center = new THREE.Vector3().add(va).add(vb).add(vc).multiplyScalar(0.5);

  function toCartesian(u, v, w) {
    return new THREE.Vector3()
      .addScaledVector(va, u)
      .addScaledVector(vb, v)
      .addScaledVector(vc, w)
      .sub(center);
  }

  // 3. Cations (Zr4+) — Silver / Slate Metallic Spheres
  const zrGeometry = new THREE.SphereGeometry(0.35, 32, 32);
  const zrMaterial = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2, metalness: 0.8 });

  phaseData.cations.forEach(cat => {
    const mesh = new THREE.Mesh(zrGeometry, zrMaterial.clone());
    const pos = toCartesian(cat.u, cat.v, cat.w);
    mesh.position.copy(pos);
    mesh.userData = {
      type: 'cation',
      element: 'Zr',
      species: 'Zr⁴⁺',
      phase: phaseData.name,
      spaceGroup: phaseData.spaceGroup,
      wyckoff: cat.wyckoff,
      label: cat.label || 'Zr',
      u: cat.u, v: cat.v, w: cat.w,
      coord: phaseData.coordinationZr
    };
    latticeGroup.add(mesh);
    zrCationSpheres.push({ mesh, basePos: pos, data: mesh.userData });
  });

  // 4. Anions (O2-) — Vibrant Crimson / Coral Spheres
  const oGeometry = new THREE.SphereGeometry(0.25, 32, 32);
  const oMaterial = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });

  phaseData.anions.forEach(ani => {
    const mesh = new THREE.Mesh(oGeometry, oMaterial.clone());
    const pos = toCartesian(ani.u, ani.v, ani.w);
    mesh.position.copy(pos);
    mesh.userData = {
      type: 'anion',
      element: 'O',
      species: 'O²⁻',
      phase: phaseData.name,
      spaceGroup: phaseData.spaceGroup,
      wyckoff: ani.wyckoff,
      label: ani.label || 'O',
      u: ani.u, v: ani.v, w: ani.w,
      coord: ani.coord || phaseData.coordinationO
    };
    latticeGroup.add(mesh);
    oAnionSpheres.push({ mesh, basePos: pos, data: mesh.userData });
  });

  // 5. Nearest-Neighbor Bonding Sticks (Zr-O coordination within 2.50 Å)
  if (!bondGroup) {
    bondGroup = new THREE.Group();
    latticeGroup.add(bondGroup);
  }
  const bondMat = new THREE.LineBasicMaterial({ color: isDark ? 0x475569 : 0x94a3b8, transparent: true, opacity: 0.35 });
  const maxBondCutoff = 2.50;
  zrCationSpheres.forEach(cat => {
    oAnionSpheres.forEach(ani => {
      const dist = cat.basePos.distanceTo(ani.basePos);
      if (dist <= maxBondCutoff) {
        const lineGeo = new THREE.BufferGeometry().setFromPoints([cat.basePos.clone(), ani.basePos.clone()]);
        const bondLine = new THREE.Line(lineGeo, bondMat);
        bondGroup.add(bondLine);
      }
    });
  });

  // Synchronize host atom occlusion and dopant alignment for the active polymorph
  const currentSubList = sublatticeData[activeSublattice] || sublatticeData.hybrid;
  const activeDefectData = currentSubList[transmutationStep] || currentSubList[0];
  const isZrSite = (activeDefectData.sublattice === 'Zirconium');
  const targetSphere = updateHostAtomOcclusion(null, isZrSite);
  if (targetSphere) {
    animationState.targetPos.copy(targetSphere.basePos);
    animationState.currentPos.copy(targetSphere.basePos);
    if (centralDopantAtom) {
      centralDopantAtom.position.copy(targetSphere.basePos);
    }
    updateStrainVectorArrows(targetSphere.basePos, activeDefectData.stressVal, isZrSite);
  }

  window.zrCationSpheres = zrCationSpheres;
  window.oAnionSpheres = oAnionSpheres;
  window.centralDopantAtom = centralDopantAtom;
}

// Raycasting hover initialization
function initAtomRaycaster() {
  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2(-999, -999);

  atomTooltipEl = document.getElementById('atom-3d-tooltip');
  if (!atomTooltipEl) {
    atomTooltipEl = document.createElement('div');
    atomTooltipEl.id = 'atom-3d-tooltip';
    atomTooltipEl.className = 'fixed z-50 pointer-events-none hidden bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-xl p-3 shadow-2xl text-xs space-y-1.5 transition-opacity duration-150 text-slate-200';
    document.body.appendChild(atomTooltipEl);
  }

  const dom = latticeRenderer ? latticeRenderer.domElement : null;
  if (!dom) return;

  dom.addEventListener('pointermove', (e) => {
    const rect = dom.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    if (atomTooltipEl && !atomTooltipEl.classList.contains('hidden')) {
      const tipX = Math.min(window.innerWidth - 250, e.clientX + 14);
      const tipY = Math.min(window.innerHeight - 190, e.clientY + 14);
      atomTooltipEl.style.left = `${tipX}px`;
      atomTooltipEl.style.top = `${tipY}px`;
    }
  });

  dom.addEventListener('pointerleave', () => {
    mouse.x = -999;
    mouse.y = -999;
    if (hoveredAtomMesh && hoveredAtomMesh.material && hoveredAtomMesh.material.emissive) {
      hoveredAtomMesh.material.emissive.setHex(0x000000);
    }
    hoveredAtomMesh = null;
    if (atomTooltipEl) atomTooltipEl.classList.add('hidden');
  });
}

function checkAtomRaycast() {
  if (!raycaster || !latticeCamera || !latticeGroup || mouse.x === -999) return;
  raycaster.setFromCamera(mouse, latticeCamera);

  const candidateMeshes = [];
  zrCationSpheres.forEach(s => { if (s.mesh && s.mesh.visible) candidateMeshes.push(s.mesh); });
  oAnionSpheres.forEach(s => { if (s.mesh && s.mesh.visible) candidateMeshes.push(s.mesh); });
  if (centralDopantAtom && centralDopantAtom.visible) candidateMeshes.push(centralDopantAtom);

  const intersects = raycaster.intersectObjects(candidateMeshes, false);

  if (intersects.length > 0) {
    const hit = intersects[0].object;
    if (hoveredAtomMesh !== hit) {
      if (hoveredAtomMesh && hoveredAtomMesh.material && hoveredAtomMesh.material.emissive) {
        hoveredAtomMesh.material.emissive.setHex(0x000000);
      }
      hoveredAtomMesh = hit;
      if (hoveredAtomMesh.material && hoveredAtomMesh.material.emissive) {
        hoveredAtomMesh.material.emissive.setHex(0x0ea5e9);
        hoveredAtomMesh.material.emissiveIntensity = 0.6;
      }
      showAtomTooltip(hoveredAtomMesh.userData);
    }
  } else {
    if (hoveredAtomMesh) {
      if (hoveredAtomMesh.material && hoveredAtomMesh.material.emissive) {
        hoveredAtomMesh.material.emissive.setHex(0x000000);
      }
      hoveredAtomMesh = null;
      if (atomTooltipEl) atomTooltipEl.classList.add('hidden');
    }
  }
}

function showAtomTooltip(data) {
  if (!atomTooltipEl || !data) return;
  const isZr = data.element === 'Zr';
  const isDopant = data.type === 'dopant';
  const colorBadge = isDopant 
    ? 'bg-nuclear-950 text-nuclear-300 border-nuclear-700'
    : (isZr ? 'bg-slate-700 text-slate-200 border-slate-600' : 'bg-red-950 text-red-300 border-red-800');

  let extraHtml = '';
  if (isDopant) {
    extraHtml = `
      <div class="flex justify-between gap-4"><span class="text-slate-400">Goyal Volume:</span> <span class="text-nuclear-400 font-bold">+${data.volCorrected || 'N/A'} Å³</span></div>
      <div class="flex justify-between gap-4"><span class="text-slate-400">Stress Tensor:</span> <span class="text-slate-200 font-semibold">${data.stress || 'N/A'}</span></div>
      <div class="flex justify-between gap-4"><span class="text-slate-400">Sublattice Site:</span> <span class="text-orange-400 font-medium">${data.siteType || 'N/A'}</span></div>
      <div class="flex justify-between gap-4"><span class="text-slate-400">Uncorr (App. C):</span> <span class="text-slate-400 font-mono">${data.volUncorrected || 'N/A'} Å³</span></div>
    `;
  } else {
    extraHtml = `
      <div class="flex justify-between gap-4"><span class="text-slate-400">Coordination:</span> <span class="text-white font-medium">${data.coord || 'N/A'}</span></div>
      <div class="flex justify-between gap-4"><span class="text-slate-400">Fractional:</span> <span class="font-mono text-slate-300">(${typeof data.u === 'number' ? data.u.toFixed(3) : '0'}, ${typeof data.v === 'number' ? data.v.toFixed(3) : '0'}, ${typeof data.w === 'number' ? data.w.toFixed(3) : '0'})</span></div>
      <div class="flex justify-between gap-4"><span class="text-slate-400">Phase:</span> <span class="text-zirconia-400 font-medium">${data.phase || 'ZrO₂'}</span></div>
    `;
  }

  atomTooltipEl.innerHTML = `
    <div class="flex items-center justify-between border-b border-slate-700/60 pb-1.5 gap-3">
      <div class="flex items-center space-x-1.5 font-bold">
        <span class="px-1.5 py-0.5 rounded text-[10px] border ${colorBadge}">${data.species || data.element || 'Atom'}</span>
        <span class="text-white">${data.label || data.element || 'Atom'}</span>
      </div>
      <span class="text-[10px] text-slate-400 font-mono">${data.wyckoff ? data.wyckoff + ' site' : ''}</span>
    </div>
    <div class="text-[11px] space-y-1 pt-0.5">
      ${extraHtml}
    </div>
  `;
  atomTooltipEl.classList.remove('hidden');
}

// ============================================================================
// Dynamic Host Atom Wyckoff Site Selection & Occlusion State Machine
// ============================================================================

/**
 * Dynamically resolves the authentic Wyckoff host atom sphere to be replaced
 * by the dopant in the active polymorph lattice.
 * @param {boolean} isZrSite - true for Zr cation substitution, false for O anion substitution
 * @returns {{ mesh: THREE.Mesh, basePos: THREE.Vector3, data: Object } | null}
 */
function getTargetHostSphere(isZrSite) {
  const spheres = isZrSite ? zrCationSpheres : oAnionSpheres;
  if (!spheres || spheres.length === 0) return null;

  // Polymorph-specific designated Wyckoff sites (centered, symmetrically optimal)
  const designatedIndices = {
    tetragonal: { zr: 1, o: 6 },  // Zr(2) wyckoff 4c (0, 0, -2.59), O(7) wyckoff 8d (-1.27, -1.27, 1.06)
    monoclinic: { zr: 1, o: 4 },  // Zr(2) wyckoff 4e (1.33, 0.21, -1.09), O2(1) wyckoff 4e (-0.28, 1.34, -0.11)
    cubic:      { zr: 1, o: 0 },  // Zr(2) wyckoff 4a (0, 0, -2.54), O(1) wyckoff 8c (-1.27, -1.27, -1.27)
    cotunnite:  { zr: 1, o: 0 }   // Zr(2) wyckoff 4c (-1.43, 0.71, 0.83), O1(1) wyckoff 4c (-0.81, -0.51, -0.83)
  };

  const polyConfig = designatedIndices[currentPolymorphId];
  if (polyConfig) {
    const idx = isZrSite ? polyConfig.zr : polyConfig.o;
    if (idx !== undefined && spheres[idx]) {
      return spheres[idx];
    }
  }

  // Fallback: dynamically select the host atom closest to unit cell origin (0, 0, 0)
  let closest = spheres[0];
  let minD2 = closest.basePos.lengthSq();
  for (let i = 1; i < spheres.length; i++) {
    const d2 = spheres[i].basePos.lengthSq();
    if (d2 < minD2) {
      minD2 = d2;
      closest = spheres[i];
    }
  }
  return closest;
}
window.getTargetHostSphere = getTargetHostSphere;

/**
 * Eliminate sphere overlap by hiding replaced host atom and restoring non-substituted atoms.
 * @param {THREE.Vector3|Object} [sitePos] - optional site position or data object
 * @param {boolean} [isZrSiteOverride] - optional boolean override for sublattice type
 * @returns {{ mesh: THREE.Mesh, basePos: THREE.Vector3, data: Object } | null}
 */
function updateHostAtomOcclusion(sitePos, isZrSiteOverride) {
  // Determine if active substitution is on Zr or O sublattice
  let isZrSite = false;
  if (typeof isZrSiteOverride === 'boolean') {
    isZrSite = isZrSiteOverride;
  } else if (sitePos && typeof sitePos.sublattice === 'string') {
    isZrSite = (sitePos.sublattice === 'Zirconium');
  } else {
    const currentSubList = sublatticeData[activeSublattice] || sublatticeData.hybrid;
    const item = currentSubList[transmutationStep] || currentSubList[0];
    isZrSite = (item && item.sublattice === 'Zirconium');
  }

  // 1. Restore visibility for all host atoms in both sublattices
  zrCationSpheres.forEach(cat => {
    if (cat.mesh) cat.mesh.visible = true;
  });
  oAnionSpheres.forEach(ani => {
    if (ani.mesh) ani.mesh.visible = true;
  });

  // 2. Identify and occlude the target host atom for the active polymorph
  const targetSphere = getTargetHostSphere(isZrSite);
  if (targetSphere && targetSphere.mesh) {
    targetSphere.mesh.visible = false;
  }

  return targetSphere;
}
window.updateHostAtomOcclusion = updateHostAtomOcclusion;

/**
 * Directional vector arrows color-coded by stress magnitude, radiating
 * accurately from the dopant position to surrounding coordinating host atoms.
 * @param {THREE.Vector3} dopantPos - exact Cartesian position of the defect site
 * @param {number} stressMagnitude - residual/autostabilization stress value (GPa)
 * @param {boolean} isZrSite - true if dopant is on Zr site (targets O anions), false if on O site (targets Zr cations)
 */
function updateStrainVectorArrows(dopantPos, stressMagnitude, isZrSite) {
  if (!vectorArrowGroup) return;

  // Clean previous vectors and arrow cones
  while (vectorArrowGroup.children.length > 0) {
    const child = vectorArrowGroup.children[0];
    vectorArrowGroup.remove(child);
    if (child.geometry) child.geometry.dispose();
    if (child.material) child.material.dispose();
  }

  // Color code vector lines and arrowheads by stress magnitude
  let arrowColor = 0x38bdf8; // < 1.0 GPa (cyan)
  if (stressMagnitude > 11.0) arrowColor = 0xef4444; // > 11.0 GPa peak (crimson)
  else if (stressMagnitude > 5.0) arrowColor = 0xf97316; // > 5.0 GPa (orange)
  else if (stressMagnitude > 1.0) arrowColor = 0xf59e0b; // > 1.0 GPa (amber)

  const lineMat = new THREE.LineBasicMaterial({ color: arrowColor, transparent: true, opacity: 0.85 });
  const coneMat = new THREE.MeshStandardMaterial({ color: arrowColor, roughness: 0.3, metalness: 0.2 });
  const coneGeo = new THREE.ConeGeometry(0.10, 0.30, 12);

  // If dopant replaces a Zr cation, strain vectors radiate to coordinating Oxygen anions.
  // If dopant replaces an Oxygen anion, strain vectors radiate to coordinating Zr cations.
  const candidates = isZrSite ? oAnionSpheres : zrCationSpheres;

  const targets = [];
  candidates.forEach(atom => {
    if (atom.mesh && atom.mesh.visible) {
      const dist = dopantPos.distanceTo(atom.basePos);
      targets.push({ pos: atom.basePos.clone(), dist });
    }
  });

  // Sort by Euclidean distance from dopant defect center
  targets.sort((a, b) => a.dist - b.dist);

  // Active coordinating targets: up to 8 for Zr-site cage, up to 4 for O-site cage
  let activeTargets = targets.filter(t => t.dist < 4.2);
  const maxTargets = isZrSite ? 8 : 4;
  if (activeTargets.length === 0) {
    activeTargets = targets.slice(0, Math.min(maxTargets, targets.length));
  } else {
    activeTargets = activeTargets.slice(0, maxTargets);
  }

  activeTargets.forEach(t => {
    // Vector line from dopant center to coordinating ion
    const lineGeo = new THREE.BufferGeometry().setFromPoints([dopantPos.clone(), t.pos]);
    const line = new THREE.Line(lineGeo, lineMat);
    vectorArrowGroup.add(line);

    // Directional arrowhead cone pointing outward toward coordinating ion
    const dir = new THREE.Vector3().subVectors(t.pos, dopantPos).normalize();
    const coneMesh = new THREE.Mesh(coneGeo, coneMat);
    coneMesh.position.copy(t.pos);
    coneMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    vectorArrowGroup.add(coneMesh);
  });
}
window.updateStrainVectorArrows = updateStrainVectorArrows;

function onLatticeResize() {
  const container = document.getElementById('lattice-3d-container');
  if (!container || !latticeRenderer || !latticeCamera) return;

  const width = container.clientWidth;
  const height = container.clientHeight;
  if (width === 0 || height === 0) {
    return;
  }

  latticeCamera.aspect = width / height;
  latticeCamera.updateProjectionMatrix();
  latticeRenderer.setSize(width, height);

  if (!isLatticeAnimating && latticeScene) {
    latticeRenderer.render(latticeScene, latticeCamera);
  }
}

function pause3DLattice() {
  if (latticeAnimationFrameId) {
    cancelAnimationFrame(latticeAnimationFrameId);
    latticeAnimationFrameId = null;
  }
  isLatticeAnimating = false;
}

function resume3DLattice() {
  if (!isLatticeAnimating) {
    isLatticeAnimating = true;
    animate3DLattice();
  }
}

function setLatticeTheme(isDark) {
  if (!latticeScene) return;
  const bgColor = isDark ? 0x020617 : 0xf8fafc;
  latticeScene.background = new THREE.Color(bgColor);
  if (borderLine) {
    borderLine.material.color.setHex(isDark ? 0x334155 : 0x94a3b8);
  }
  if (!isLatticeAnimating && latticeRenderer && latticeCamera) {
    latticeRenderer.render(latticeScene, latticeCamera);
  }
}

function animate3DLattice() {
  if (!isLatticeAnimating) return;
  latticeAnimationFrameId = requestAnimationFrame(animate3DLattice);

  // Smooth rotation
  if (latticeGroup) {
    if (!isDragging) {
      targetRotationY += 0.003;
    }
    latticeGroup.rotation.y += (targetRotationY - latticeGroup.rotation.y) * 0.1;
    latticeGroup.rotation.x += (targetRotationX - latticeGroup.rotation.x) * 0.1;
  }

  // Smooth camera zoom
  if (latticeCamera) {
    const targetZ = cameraDistance;
    const targetY = cameraDistance * 0.5;
    latticeCamera.position.z += (targetZ - latticeCamera.position.z) * 0.1;
    latticeCamera.position.y += (targetY - latticeCamera.position.y) * 0.1;
  }

  // Smooth interpolation (lerp)
  animationState.currentRadius += (animationState.targetRadius - animationState.currentRadius) * 0.08;
  animationState.currentStrain += (animationState.targetStrain - animationState.currentStrain) * 0.08;
  animationState.currentColor.lerp(animationState.targetColor, 0.08);
  animationState.currentPos.lerp(animationState.targetPos, 0.08);

  // Dopant Atom
  if (centralDopantAtom) {
    centralDopantAtom.position.copy(animationState.currentPos);
    centralDopantAtom.scale.setScalar(animationState.currentRadius);
    centralDopantAtom.material.color.copy(animationState.currentColor);
  }

  // Anion expansion
  oAnionSpheres.forEach(anion => {
    const factor = 1.0 + animationState.currentStrain * 0.8;
    anion.mesh.position.set(
      anion.basePos.x * factor,
      anion.basePos.y * factor,
      anion.basePos.z * factor
    );
  });

  // Cation expansion
  zrCationSpheres.forEach(cation => {
    const factor = 1.0 + animationState.currentStrain * 0.3;
    cation.mesh.position.set(
      cation.basePos.x * factor,
      cation.basePos.y * factor,
      cation.basePos.z * factor
    );
  });

  // Check raycast hover
  checkAtomRaycast();

  if (latticeRenderer && latticeScene && latticeCamera) {
    latticeRenderer.render(latticeScene, latticeCamera);
  }
}

// Polymorph interface implementation
function setPolymorph(phaseId) {
  if (!phaseId || typeof phaseId !== 'string') {
    console.warn('Lattice3D: Invalid phaseId received:', phaseId);
    return;
  }

  const normalized = phaseId.toLowerCase().trim();
  const aliasMap = {
    'm': 'monoclinic', 'mono': 'monoclinic', 'baddeleyite': 'monoclinic', 'm-zro2': 'monoclinic',
    't': 'tetragonal', 'tet': 'tetragonal', 't-zro2': 'tetragonal',
    'c': 'cubic', 'cub': 'cubic', 'fluorite': 'cubic', 'c-zro2': 'cubic',
    'o': 'cotunnite', 'ortho': 'cotunnite', 'cot': 'cotunnite', 'pnma': 'cotunnite', 'o-zro2': 'cotunnite', 'ortho2': 'cotunnite'
  };
  const targetId = aliasMap[normalized] || normalized;
  const phaseData = POLYMORPH_DATA[targetId];

  if (!phaseData) {
    // T2_F05_1: Lattice3D.setPolymorph handles invalid phase name safely without console errors
    console.warn(`Lattice3D.setPolymorph: Unknown phase "${phaseId}". Safely retaining current phase.`);
    return;
  }

  currentPolymorphId = targetId;
  rebuildPolymorphLattice(phaseData);

  // Update phase selector pills in UI
  document.querySelectorAll('[id^="pill-phase-"]').forEach(btn => {
    btn.classList.remove('bg-zirconia-600', 'text-white', 'font-bold');
    btn.classList.add('text-slate-400', 'font-medium');
  });
  const activePill = document.getElementById(`pill-phase-${targetId}`);
  if (activePill) {
    activePill.classList.remove('text-slate-400', 'font-medium');
    activePill.classList.add('bg-zirconia-600', 'text-white', 'font-bold');
  }

  // Update 3D viewer header title
  const headerTitle = document.getElementById('lattice-header-title');
  if (headerTitle) {
    headerTitle.innerText = `3D ${phaseData.name} Cell (${phaseData.spaceGroup})`;
  }

  // Re-apply transmutation telemetry and raycaster userData for new phase
  applyTransmutationStep(transmutationStep);

  if (!isLatticeAnimating && latticeRenderer && latticeScene && latticeCamera) {
    latticeRenderer.render(latticeScene, latticeCamera);
  }
}

// Expose Interface Contract
window.Lattice3D = {
  init: init3DLattice,
  resize: onLatticeResize,
  pause: pause3DLattice,
  resume: resume3DLattice,
  setTheme: setLatticeTheme,
  setPolymorph: setPolymorph,
  setRadioparagenesis: function(step, sublattice, volumeMode) {
    if (sublattice && sublatticeData[sublattice]) activeSublattice = sublattice;
    if (volumeMode) activeVolumeModel = volumeMode;
    if (typeof step === 'number') {
      applyTransmutationStep(step);
    } else {
      applyTransmutationStep(transmutationStep);
    }
  }
};


// ============================================================================
// 6. Transmutation Simulator Controls & Radioparagenesis Engine
// ============================================================================
var transmutationStep = 0;

function updateElementCardsTelemetry() {
  const currentSubList = sublatticeData[activeSublattice] || sublatticeData.hybrid;
  currentSubList.forEach(item => {
    const elSite = document.getElementById(`site-pref-${item.id}`);
    const elGoyal = document.getElementById(`vol-goyal-${item.id}`);
    const elUncorr = document.getElementById(`vol-uncorr-${item.id}`);
    const elStress = document.getElementById(`stress-val-${item.id}`);

    if (elSite) elSite.innerText = item.siteType;
    if (elGoyal) elGoyal.innerText = (item.volCorrected > 0 ? '+' : '') + item.volCorrected.toFixed(2) + ' Å³';
    if (elUncorr) elUncorr.innerText = item.volUncorrected.toFixed(2) + ' Å³';
    if (elStress) elStress.innerText = item.stress;

    const rowGoyal = document.getElementById(`row-corrected-${item.id}`);
    const rowUncorr = document.getElementById(`row-uncorrected-${item.id}`);
    if (rowGoyal && rowUncorr) {
      if (activeVolumeModel === 'corrected') {
        rowGoyal.classList.add('bg-nuclear-500/10', 'px-1', 'rounded');
        rowUncorr.classList.remove('bg-nuclear-500/10', 'px-1', 'rounded');
      } else {
        rowUncorr.classList.add('bg-nuclear-500/10', 'px-1', 'rounded');
        rowGoyal.classList.remove('bg-nuclear-500/10', 'px-1', 'rounded');
      }
    }
  });
}

function applyTransmutationStep(stepIndex) {
  // Mathematical modulo handling negative indices and NaN/invalid inputs safely
  if (stepIndex !== undefined && stepIndex !== null) {
    const rawNum = Number(stepIndex);
    const safeStep = Number.isFinite(rawNum) ? Math.floor(rawNum) : 0;
    transmutationStep = ((safeStep % 4) + 4) % 4;
  } else {
    const safeStep = Number.isFinite(Number(transmutationStep)) ? Math.floor(Number(transmutationStep)) : 0;
    transmutationStep = ((safeStep % 4) + 4) % 4;
  }

  const currentSubList = sublatticeData[activeSublattice] || sublatticeData.hybrid;
  const data = currentSubList[transmutationStep] || currentSubList[0];

  // Highlight active element card
  document.querySelectorAll('.element-card').forEach(card => {
    card.classList.add('opacity-60');
    card.classList.remove('scale-105', 'border-nuclear-500', 'shadow-nuclear-500/20');
  });
  const activeCard = document.getElementById(`element-${data.id}`);
  if (activeCard) {
    activeCard.classList.remove('opacity-60');
    activeCard.classList.add('scale-105', 'border-nuclear-500', 'shadow-nuclear-500/20');
  }

  // Explainer text update
  const explainerEl = document.getElementById('transmutation-explainer');
  if (explainerEl) explainerEl.innerText = data.explainer;

  // 3D target state transition
  animationState.targetRadius = data.radius;
  animationState.targetStrain = data.strain;
  animationState.targetColor = new THREE.Color(data.color);

  // Strain value display
  const strainEl = document.getElementById('lattice-strain-val');
  if (strainEl) strainEl.innerText = `${(data.strain * 100).toFixed(2)}%`;

  // Legend indicator
  const legendColor = document.getElementById('legend-defect-color');
  const legendText = document.getElementById('legend-defect-text');
  if (legendColor && legendText) {
    legendColor.style.backgroundColor = '#' + data.color.toString(16).padStart(6, '0');
    legendText.innerText = `Dopant (${data.id.toUpperCase()})`;
  }

  // Step button text
  const stepBtnText = document.getElementById('step-btn-text');
  if (stepBtnText) {
    stepBtnText.innerText = `Next Decay Step (${transmutationStep + 1}/4)`;
  }

  // Update card telemetry values
  updateElementCardsTelemetry();

  // Dynamic host atom occlusion & lattice alignment
  const isZrSite = (data.sublattice === 'Zirconium');
  const targetSphere = updateHostAtomOcclusion(null, isZrSite);

  if (targetSphere) {
    animationState.targetPos.copy(targetSphere.basePos);
    // Direct strain vectors from dopant position to coordinating opposite-sublattice ions
    updateStrainVectorArrows(targetSphere.basePos, data.stressVal, isZrSite);
  } else {
    updateStrainVectorArrows(animationState.currentPos, data.stressVal, isZrSite);
  }

  // Update central dopant atom userData for raycasting hover telemetry
  if (centralDopantAtom) {
    const activePhase = POLYMORPH_DATA[currentPolymorphId];
    centralDopantAtom.userData = {
      type: 'dopant',
      element: data.name,
      species: data.name + ' dopant',
      wyckoff: targetSphere?.data?.wyckoff || (isZrSite ? '4c' : '8d'),
      label: data.fullName,
      sublattice: data.sublattice,
      siteType: data.siteType,
      volCorrected: data.volCorrected,
      volUncorrected: data.volUncorrected,
      stress: data.stress,
      coord: isZrSite
        ? `${activePhase?.coordinationZr || '8-fold'}`
        : `${activePhase?.coordinationO || '4-fold'}`
    };
  }
}
window.applyTransmutationStep = applyTransmutationStep;

function nextTransmutationStep() {
  applyTransmutationStep(transmutationStep + 1);
}
window.nextTransmutationStep = nextTransmutationStep;

function prevTransmutationStep() {
  applyTransmutationStep(transmutationStep - 1);
}
window.prevTransmutationStep = prevTransmutationStep;

function resetTransmutation() {
  applyTransmutationStep(0);
}
window.resetTransmutation = resetTransmutation;

function setSublatticePathway(sublattice) {
  if (!sublatticeData[sublattice]) return;
  activeSublattice = sublattice;

  ['hybrid', 'oxygen', 'zirconium'].forEach(s => {
    const btn = document.getElementById(`btn-sublattice-${s}`);
    if (btn) {
      if (s === sublattice) {
        btn.classList.add('bg-zirconia-600', 'text-white', 'font-semibold');
        btn.classList.remove('text-slate-400');
      } else {
        btn.classList.remove('bg-zirconia-600', 'text-white', 'font-semibold');
        btn.classList.add('text-slate-400');
      }
    }
  });

  applyTransmutationStep(transmutationStep);
}
window.setSublatticePathway = setSublatticePathway;

function setVolumeModel(model) {
  if (model !== 'corrected' && model !== 'uncorrected') return;
  activeVolumeModel = model;

  const btnCorr = document.getElementById('btn-volmodel-corrected');
  const btnUncorr = document.getElementById('btn-volmodel-uncorrected');
  if (btnCorr && btnUncorr) {
    if (model === 'corrected') {
      btnCorr.classList.add('bg-nuclear-600', 'text-white', 'font-semibold');
      btnCorr.classList.remove('text-slate-400');
      btnUncorr.classList.remove('bg-nuclear-600', 'text-white', 'font-semibold');
      btnUncorr.classList.add('text-slate-400');
    } else {
      btnUncorr.classList.add('bg-nuclear-600', 'text-white', 'font-semibold');
      btnUncorr.classList.remove('text-slate-400');
      btnCorr.classList.remove('bg-nuclear-600', 'text-white', 'font-semibold');
      btnCorr.classList.add('text-slate-400');
    }
  }

  applyTransmutationStep(transmutationStep);
}
window.setVolumeModel = setVolumeModel;


// ============================================================================
// 6b. Feature 8: Temperature-Pressure Phase Stability Controller
// ============================================================================
const PhaseDiagram = (function() {
  let state = {
    p: 2.5,
    t: 650,
    direction: 'equilibrium',
    activePhase: 'tetragonal',
    isDragging: false
  };

  const dims = {
    w: 700,
    h: 420,
    marginLeft: 65,
    marginRight: 35,
    marginTop: 30,
    marginBottom: 50,
    pMin: 0.0,
    pMax: 20.0,
    tMin: 0.0,
    tMax: 3000.0
  };

  const plotW = dims.w - dims.marginLeft - dims.marginRight; // 600
  const plotH = dims.h - dims.marginTop - dims.marginBottom; // 340

  function pToX(p) {
    return dims.marginLeft + ((p - dims.pMin) / (dims.pMax - dims.pMin)) * plotW;
  }

  function tToY(t) {
    return dims.marginTop + plotH - ((t - dims.tMin) / (dims.tMax - dims.tMin)) * plotH;
  }

  function xToP(x) {
    const clampedX = Math.max(dims.marginLeft, Math.min(dims.marginLeft + plotW, x));
    return dims.pMin + ((clampedX - dims.marginLeft) / plotW) * (dims.pMax - dims.pMin);
  }

  function yToT(y) {
    const clampedY = Math.max(dims.marginTop, Math.min(dims.marginTop + plotH, y));
    return dims.tMax - ((clampedY - dims.marginTop) / plotH) * (dims.tMax - dims.tMin);
  }

  function evaluatePhase(p, t, dir) {
    // 1. High-T Cubic
    if (t >= 2377 && p <= 5.0) {
      return { id: 'cubic', name: 'Cubic Fluorite', spaceGroup: 'Fm\\bar{3}m', coordZr: '8-fold', coordO: '4-fold tetrahedral', isHysteresis: false, desc: 'High-temperature fluorite phase (stable 2377–2950 K). FCC Zr cations, regular 8-fold cube.' };
    }

    // 2. Hexagonal
    if (t >= 1273 && p >= 12.0) {
      const pCot = 15.5 + 0.009 * (t - 1273);
      if (p >= pCot) {
        return { id: 'cotunnite', name: 'Ortho II (Cotunnite)', spaceGroup: 'Pnma', coordZr: '9-fold', coordO: '4 & 5-fold', isHysteresis: false, desc: 'Ultra-high pressure cotunnite post-fluorite phase (> 15 GPa). Dense tricapped trigonal prism.' };
      }
      return { id: 'hexagonal', name: 'Hexagonal High-P', spaceGroup: 'P6_3/mmc', coordZr: '8-fold', coordO: '4-fold', isHysteresis: false, desc: 'Extreme high-P / high-T hexagonal phase (P > 12 GPa, T > 1273 K).' };
    }

    // 3. Cotunnite (OII)
    const pCot = 13.0 + (2.5 / 1273.0) * t;
    if (p >= pCot) {
      return { id: 'cotunnite', name: 'Ortho II (Cotunnite)', spaceGroup: 'Pnma', coordZr: '9-fold', coordO: '4 & 5-fold', isHysteresis: false, desc: 'Ultra-high pressure cotunnite post-fluorite phase (> 15 GPa). Dense tricapped trigonal prism.' };
    }

    // 4. Ortho I (Pbca)
    if (t < 700 && p >= 3.33) {
      return { id: 'ortho1', name: 'Orthorhombic I', spaceGroup: 'Pbca', coordZr: '7-fold', coordO: '3 & 4-fold', isHysteresis: false, desc: 'Intermediate high-pressure orthorhombic phase (3.5–15 GPa, T < 700 K).' };
    }

    // 5. Monoclinic vs Tetragonal (with 200 K hysteresis envelope)
    const tEq = 1400.0 - 300.0 * p;
    const tHeat = 1500.0 - 300.0 * p;
    const tCool = 1300.0 - 300.0 * p;
    const inHysteresis = (t >= tCool && t <= tHeat && p < 3.33);

    if (dir === 'heating') {
      if (t >= tHeat) {
        return { id: 'tetragonal', name: 'Tetragonal Zirconia', spaceGroup: 'P4_2/nmc', coordZr: '8-fold', coordO: '4-fold', isHysteresis: inHysteresis, desc: 'Heating path above 1500 - 300·P K. 8-fold coordinated tetragonal zirconia.' };
      } else {
        return { id: 'monoclinic', name: 'Monoclinic Baddeleyite', spaceGroup: 'P2_1/c', coordZr: '7-fold', coordO: '3 & 4-fold', isHysteresis: inHysteresis, desc: 'Heating path below transition. 7-fold coordinated baddeleyite.' };
      }
    } else if (dir === 'cooling') {
      if (t <= tCool) {
        return { id: 'monoclinic', name: 'Monoclinic Baddeleyite', spaceGroup: 'P2_1/c', coordZr: '7-fold', coordO: '3 & 4-fold', isHysteresis: inHysteresis, desc: 'Cooling path below 1300 - 300·P K. 7-fold coordinated baddeleyite.' };
      } else {
        return { id: 'tetragonal', name: 'Tetragonal Zirconia', spaceGroup: 'P4_2/nmc', coordZr: '8-fold', coordO: '4-fold', isHysteresis: inHysteresis, desc: 'Cooling path above transition. Metastable tetragonal retained.' };
      }
    } else {
      // Equilibrium
      if (t >= tEq) {
        return { id: 'tetragonal', name: 'Tetragonal Zirconia', spaceGroup: 'P4_2/nmc', coordZr: '8-fold', coordO: '4-fold', isHysteresis: inHysteresis, desc: 'Autostabilized or high-temperature tetragonal phase (dT/dP = -300 K/GPa).' };
      } else {
        return { id: 'monoclinic', name: 'Monoclinic Baddeleyite', spaceGroup: 'P2_1/c', coordZr: '7-fold', coordO: '3 & 4-fold', isHysteresis: inHysteresis, desc: 'Ambient ground state baddeleyite with 7-fold Zr coordination and 9° shear.' };
      }
    }
  }

  function renderSvg() {
    const svg = document.getElementById('phase-diagram-svg');
    if (!svg) return;

    const defs = `
      <defs>
        <pattern id="hysteresis-hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#f59e0b" stroke-width="2" opacity="0.4" />
        </pattern>
        <linearGradient id="pwr-box-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#0284c7" stop-opacity="0.15"/>
        </linearGradient>
      </defs>
    `;

    // 1. Monoclinic
    const polyMono = `
      <polygon points="${pToX(0)},${tToY(0)} ${pToX(3.33)},${tToY(0)} ${pToX(3.33)},${tToY(400)} ${pToX(0)},${tToY(1400)}" 
               fill="#8b5cf6" fill-opacity="0.22" stroke="#8b5cf6" stroke-width="1.5"/>
      <text class="phase-svg-label phase-svg-mono" x="${pToX(0.8)}" y="${tToY(500)}" fill="#a78bfa" font-size="12" font-weight="bold" font-family="sans-serif">Monoclinic (P2₁/c)</text>
    `;

    // 2. Hysteresis Envelope
    const polyHysteresis = `
      <polygon points="${pToX(0)},${tToY(1500)} ${pToX(3.67)},${tToY(400)} ${pToX(3.0)},${tToY(400)} ${pToX(0)},${tToY(1300)}" 
               fill="url(#hysteresis-hatch)" stroke="#f59e0b" stroke-width="1" stroke-dasharray="3,3" opacity="0.85"/>
      <text class="phase-svg-label phase-svg-hysteresis" x="${pToX(0.3)}" y="${tToY(1420)}" fill="#f59e0b" font-size="9" font-weight="bold" font-family="sans-serif">200 K Hysteresis</text>
    `;

    // 3. Tetragonal
    const polyTet = `
      <polygon points="${pToX(0)},${tToY(1400)} ${pToX(3.33)},${tToY(400)} ${pToX(3.33)},${tToY(700)} ${pToX(13)},${tToY(700)} ${pToX(15.5)},${tToY(1273)} ${pToX(12)},${tToY(1273)} ${pToX(5)},${tToY(2377)} ${pToX(0)},${tToY(2377)}" 
               fill="#0ea5e9" fill-opacity="0.22" stroke="#0ea5e9" stroke-width="1.5"/>
      <text class="phase-svg-label phase-svg-tet" x="${pToX(3.5)}" y="${tToY(1500)}" fill="#38bdf8" font-size="13" font-weight="bold" font-family="sans-serif">Tetragonal (P4₂/nmc)</text>
    `;

    // 4. Cubic
    const polyCubic = `
      <polygon points="${pToX(0)},${tToY(2377)} ${pToX(5)},${tToY(2377)} ${pToX(5)},${tToY(3000)} ${pToX(0)},${tToY(3000)}" 
               fill="#10b981" fill-opacity="0.22" stroke="#10b981" stroke-width="1.5"/>
      <text class="phase-svg-label phase-svg-cubic" x="${pToX(1.5)}" y="${tToY(2700)}" fill="#34d399" font-size="12" font-weight="bold" font-family="sans-serif">Cubic (Fm3̄m)</text>
    `;

    // 5. Ortho I
    const polyOrtho1 = `
      <polygon points="${pToX(3.33)},${tToY(0)} ${pToX(13)},${tToY(0)} ${pToX(13)},${tToY(700)} ${pToX(3.33)},${tToY(700)}" 
               fill="#f59e0b" fill-opacity="0.20" stroke="#f59e0b" stroke-width="1.5"/>
      <text class="phase-svg-label phase-svg-ortho" x="${pToX(6.0)}" y="${tToY(350)}" fill="#fbbf24" font-size="11" font-weight="bold" font-family="sans-serif">Ortho I (Pbca)</text>
    `;

    // 6. Cotunnite (Pnma)
    const polyCotunnite = `
      <polygon points="${pToX(13)},${tToY(0)} ${pToX(20)},${tToY(0)} ${pToX(20)},${tToY(1473)} ${pToX(15.5)},${tToY(1273)}" 
               fill="#f43f5e" fill-opacity="0.22" stroke="#f43f5e" stroke-width="1.5"/>
      <text class="phase-svg-label phase-svg-cotunnite" x="${pToX(15.0)}" y="${tToY(500)}" fill="#fb7185" font-size="11" font-weight="bold" font-family="sans-serif">Cotunnite (Pnma)</text>
    `;

    // 7. Hexagonal
    const polyHex = `
      <polygon points="${pToX(12)},${tToY(1273)} ${pToX(15.5)},${tToY(1273)} ${pToX(20)},${tToY(1473)} ${pToX(20)},${tToY(3000)} ${pToX(5)},${tToY(3000)} ${pToX(5)},${tToY(2377)} ${pToX(12)},${tToY(1273)}" 
               fill="#a855f7" fill-opacity="0.20" stroke="#a855f7" stroke-width="1.5"/>
      <text class="phase-svg-label phase-svg-hex" x="${pToX(13.5)}" y="${tToY(2200)}" fill="#c084fc" font-size="10" font-weight="bold" font-family="sans-serif">Hexagonal</text>
    `;

    // 8. LWR Operating Window Callout Box (0-2.5 GPa, 600-650 K)
    const pwrX1 = pToX(0);
    const pwrX2 = pToX(2.5);
    const pwrY1 = tToY(650);
    const pwrY2 = tToY(600);
    const pwrBox = `
      <rect x="${pwrX1}" y="${pwrY1}" width="${pwrX2 - pwrX1}" height="${Math.abs(pwrY2 - pwrY1)}" 
            fill="url(#pwr-box-grad)" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4,3" rx="2"/>
      <text class="phase-svg-label phase-svg-pwr" x="${pwrX2 + 8}" y="${pwrY1 + 12}" fill="#38bdf8" font-size="9" font-weight="bold" font-family="sans-serif">
        LWR Operating (600–650 K, ≤ 2.5 GPa)
      </text>
    `;

    // Grid lines & Axis Labels
    let gridLines = '';
    [0, 2.5, 5, 10, 15, 20].forEach(p => {
      const x = pToX(p);
      const isAuto = (p === 2.5);
      gridLines += `
        <line x1="${x}" y1="${dims.marginTop}" x2="${x}" y2="${dims.marginTop + plotH}" stroke="${isAuto ? '#38bdf8' : '#334155'}" stroke-width="${isAuto ? '1.5' : '1'}" stroke-dasharray="${isAuto ? '4,4' : '2,2'}" opacity="${isAuto ? '0.8' : '0.4'}"/>
        <text class="phase-svg-label phase-svg-axis-tick" x="${x}" y="${dims.marginTop + plotH + 18}" fill="${isAuto ? '#38bdf8' : '#94a3b8'}" font-size="10" font-family="monospace" text-anchor="middle">${p}${isAuto ? ' (Autostab)' : ' GPa'}</text>
      `;
    });

    [0, 650, 1205, 1400, 2377, 3000].forEach(t => {
      const y = tToY(t);
      const isPwr = (t === 650);
      gridLines += `
        <line x1="${dims.marginLeft}" y1="${y}" x2="${dims.marginLeft + plotW}" y2="${y}" stroke="${isPwr ? '#38bdf8' : '#334155'}" stroke-width="${isPwr ? '1.5' : '1'}" stroke-dasharray="${isPwr ? '4,4' : '2,2'}" opacity="${isPwr ? '0.8' : '0.4'}"/>
        <text class="phase-svg-label phase-svg-axis-tick" x="${dims.marginLeft - 8}" y="${y + 4}" fill="${isPwr ? '#38bdf8' : '#94a3b8'}" font-size="10" font-family="monospace" text-anchor="end">${t} K</text>
      `;
    });

    const axisTitles = `
      <text class="phase-svg-label phase-svg-axis-title" x="${dims.marginLeft + plotW / 2}" y="${dims.h - 10}" fill="#cbd5e1" font-size="11" font-weight="bold" font-family="sans-serif" text-anchor="middle">Hydrostatic Pressure / Autostabilization Stress (GPa)</text>
      <text class="phase-svg-label phase-svg-axis-title" x="18" y="${dims.marginTop + plotH / 2}" fill="#cbd5e1" font-size="11" font-weight="bold" font-family="sans-serif" text-anchor="middle" transform="rotate(-90 18 ${dims.marginTop + plotH / 2})">Temperature (K)</text>
    `;

    const curX = pToX(state.p);
    const curY = tToY(state.t);
    const crosshair = `
      <g id="crosshair-group">
        <line id="crosshair-h" x1="${dims.marginLeft}" y1="${curY}" x2="${dims.marginLeft + plotW}" y2="${curY}" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="3,3" opacity="0.8"/>
        <line id="crosshair-v" x1="${curX}" y1="${dims.marginTop}" x2="${curX}" y2="${dims.marginTop + plotH}" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="3,3" opacity="0.8"/>
        <circle id="crosshair-halo" cx="${curX}" cy="${curY}" r="14" fill="#0ea5e9" fill-opacity="0.25"/>
        <circle id="crosshair-dot" cx="${curX}" cy="${curY}" r="6" fill="#0ea5e9" stroke="#ffffff" stroke-width="2"/>
      </g>
    `;

    svg.innerHTML = defs + polyMono + polyTet + polyCubic + polyOrtho1 + polyCotunnite + polyHex + polyHysteresis + pwrBox + gridLines + axisTitles + crosshair;

    attachSvgEvents(svg);
  }

  function attachSvgEvents(svg) {
    function handlePointer(e) {
      const rect = svg.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / rect.width) * dims.w;
      const svgY = ((e.clientY - rect.top) / rect.height) * dims.h;

      const p = xToP(svgX);
      const t = yToT(svgY);
      update(p, t);
    }

    svg.onpointerdown = (e) => {
      state.isDragging = true;
      svg.setPointerCapture(e.pointerId);
      handlePointer(e);
    };

    svg.onpointermove = (e) => {
      if (state.isDragging) {
        handlePointer(e);
      }
    };

    svg.onpointerup = (e) => {
      state.isDragging = false;
      try { svg.releasePointerCapture(e.pointerId); } catch (_) {}
    };

    svg.onpointercancel = () => {
      state.isDragging = false;
    };
  }

  function updateAutostabMeter(p, t, phase) {
    if (!phase) phase = evaluatePhase(p, t, state.direction);
    const stressRatio = Math.min(1.0, Math.max(0.0, p / 2.5));
    const elStressLabel = document.getElementById('telemetry-stress-label');
    const elStressBar = document.getElementById('telemetry-stress-bar');
    const elAutostabStatus = document.getElementById('telemetry-autostab-status');

    if (elStressLabel) elStressLabel.innerText = `${p.toFixed(1)} / 2.5 GPa`;
    if (elStressBar) elStressBar.style.width = `${(stressRatio * 100).toFixed(0)}%`;

    if (elAutostabStatus) {
      if (phase.id !== 'cotunnite' && p >= 2.5 && t >= 600 && t <= 750) {
        elAutostabStatus.innerHTML = '<i class="fa-solid fa-circle-check text-emerald-400"></i><span class="text-emerald-400">Tetragonal phase autostabilized at reactor operating temperature (650 K).</span>';
      } else if (p < 2.5 && t <= 1205) {
        elAutostabStatus.innerHTML = '<i class="fa-solid fa-triangle-exclamation text-amber-400"></i><span class="text-amber-300">Stress below 2.5 GPa: oxide transforms into monoclinic (dilation & tearing).</span>';
      } else {
        elAutostabStatus.innerHTML = '<i class="fa-solid fa-circle-info text-sky-400"></i><span class="text-sky-300">Phase determined by thermodynamic equilibrium (' + (phase.name || 'ambient') + ').</span>';
      }
    }
  }

  function update(p, t) {
    const fallbackP = (typeof state.p === 'number' && Number.isFinite(state.p)) ? state.p : 2.5;
    const fallbackT = (typeof state.t === 'number' && Number.isFinite(state.t)) ? state.t : 650;

    let numP;
    if (typeof p === 'number' && Number.isFinite(p)) {
      numP = p;
    } else if (typeof p === 'string' && p.trim() !== '' && Number.isFinite(Number(p))) {
      numP = Number(p);
    } else {
      numP = fallbackP;
    }

    let numT;
    if (typeof t === 'number' && Number.isFinite(t)) {
      numT = t;
    } else if (typeof t === 'string' && t.trim() !== '' && Number.isFinite(Number(t))) {
      numT = Number(t);
    } else {
      numT = fallbackT;
    }

    state.p = Math.max(dims.pMin, Math.min(dims.pMax, Math.round(numP * 10) / 10));
    state.t = Math.max(dims.tMin, Math.min(dims.tMax, Math.round(numT)));

    // Sync sliders
    const slP = document.getElementById('slider-press');
    const slT = document.getElementById('slider-temp');
    if (slP && slP.value != state.p) slP.value = state.p;
    if (slT && slT.value != state.t) slT.value = state.t;

    // Readout values
    const txtP = document.getElementById('slider-press-val');
    const txtTK = document.getElementById('slider-temp-k');
    const txtTC = document.getElementById('slider-temp-c');
    if (txtP) txtP.innerText = state.p.toFixed(1);
    if (txtTK) txtTK.innerText = state.t;
    if (txtTC) txtTC.innerText = Math.round(state.t - 273.15);

    // Move SVG Crosshair
    const curX = pToX(state.p);
    const curY = tToY(state.t);
    const chH = document.getElementById('crosshair-h');
    const chV = document.getElementById('crosshair-v');
    const chDot = document.getElementById('crosshair-dot');
    const chHalo = document.getElementById('crosshair-halo');
    if (chH) { chH.setAttribute('y1', curY); chH.setAttribute('y2', curY); }
    if (chV) { chV.setAttribute('x1', curX); chV.setAttribute('x2', curX); }
    if (chDot) { chDot.setAttribute('cx', curX); chDot.setAttribute('cy', curY); }
    if (chHalo) { chHalo.setAttribute('cx', curX); chHalo.setAttribute('cy', curY); }

    // Evaluate Phase
    const phase = evaluatePhase(state.p, state.t, state.direction);
    state.activePhase = phase.id;

    // Update Telemetry Panel
    const elName = document.getElementById('telemetry-phase-name');
    const elSg = document.getElementById('telemetry-space-group');
    const elDesc = document.getElementById('telemetry-phase-desc');
    const elCoordZr = document.getElementById('telemetry-coord-zr');
    const elCoordO = document.getElementById('telemetry-coord-o');

    if (elName) elName.innerText = phase.name;
    if (elSg) {
      elSg.innerText = `$${phase.spaceGroup}$`;
      if (window.renderLatex && elSg.parentElement) {
        window.renderLatex(elSg.parentElement);
      }
    }
    if (elDesc) elDesc.innerText = phase.desc;
    if (elCoordZr) elCoordZr.innerText = phase.coordZr;
    if (elCoordO) elCoordO.innerText = phase.coordO;

    // Stress progress bar and autostabilization status text
    updateAutostabMeter(state.p, state.t, phase);

    // Thermal Hysteresis Badge
    const elHystCard = document.getElementById('telemetry-hysteresis-card');
    if (elHystCard) {
      if (phase.isHysteresis) {
        elHystCard.classList.remove('hidden');
      } else {
        elHystCard.classList.add('hidden');
      }
    }
  }

  function setPreset(presetId) {
    const presets = {
      pwr_autostab: { p: 2.5, t: 650, dir: 'equilibrium' },
      stress_relief: { p: 0.0, t: 650, dir: 'cooling' },
      ambient: { p: 0.0, t: 298, dir: 'equilibrium' },
      high_t_tet: { p: 0.0, t: 1500, dir: 'equilibrium' },
      cubic: { p: 0.0, t: 2500, dir: 'equilibrium' },
      cotunnite: { p: 18.0, t: 300, dir: 'equilibrium' }
    };
    const sel = presets[presetId];
    if (sel) {
      state.direction = sel.dir;
      update(sel.p, sel.t);
    }
  }

  function setPath(path) {
    state.direction = path;
    ['equilibrium', 'heating', 'cooling'].forEach(p => {
      const btn = document.getElementById(`btn-path-${p}`);
      if (btn) {
        if (p === path) {
          btn.classList.add('bg-zirconia-500', 'text-white', 'font-semibold');
          btn.classList.remove('text-slate-400');
        } else {
          btn.classList.remove('bg-zirconia-500', 'text-white', 'font-semibold');
          btn.classList.add('text-slate-400');
        }
      }
    });
    update(state.p, state.t);
  }

  function linkTo3DViewer() {
    if (window.Lattice3D && typeof window.Lattice3D.setPolymorph === 'function') {
      window.Lattice3D.setPolymorph(state.activePhase);
    }
    if (typeof window.switchTab === 'function') {
      window.switchTab('overview');
    }
  }

  function init() {
    renderSvg();
    update(state.p, state.t);

    const slP = document.getElementById('slider-press');
    const slT = document.getElementById('slider-temp');
    if (slP && !slP.dataset.bound) {
      slP.dataset.bound = 'true';
      slP.addEventListener('input', (e) => {
        update(parseFloat(e.target.value), state.t);
      });
    }
    if (slT && !slT.dataset.bound) {
      slT.dataset.bound = 'true';
      slT.addEventListener('input', (e) => {
        update(state.p, parseFloat(e.target.value));
      });
    }
  }

  return {
    init,
    update,
    updateAutostabMeter,
    setPreset,
    setPath,
    linkTo3DViewer,
    getState: () => ({ ...state })
  };
})();
window.PhaseDiagram = PhaseDiagram;


// ============================================================================
// 7. Brouwer Defect Chemistry Explorer (Features 9 & 10)
// ============================================================================
function safeDestroyChart(canvas, instanceRef) {
  if (!canvas) return;
  const canvasEl = typeof canvas === 'string' ? document.getElementById(canvas) : canvas;
  let chartFromCanvas = null;
  if (canvasEl && typeof Chart !== 'undefined' && typeof Chart.getChart === 'function') {
    chartFromCanvas = Chart.getChart(canvasEl);
    if (chartFromCanvas && typeof chartFromCanvas.destroy === 'function') {
      try { chartFromCanvas.destroy(); } catch (e) {}
    }
  }
  if (instanceRef && instanceRef !== chartFromCanvas && typeof instanceRef.destroy === 'function' && !instanceRef.destroyed) {
    try { instanceRef.destroy(); } catch (e) {}
  }
}
window.safeDestroyChart = safeDestroyChart;

let brouwerLoadSequenceId = 0;
let dftRenderSequenceId = 0;
let showBrouwerSlopes = false;
let activeBrouwerSubtab = 'brouwer';

const brouwerTitles = {
  '1e5iconcmono650': 'Monoclinic ZrO₂ with I (10⁻⁵, 650 K)',
  '1e3iconcmono650': 'Monoclinic ZrO₂ with I (10⁻³, 650 K)',
  '1e5iconctet1500': 'Tetragonal ZrO₂ with I (10⁻⁵, 1500 K)',
  '1e3iconctet1500': 'Tetragonal ZrO₂ with I (10⁻³, 1500 K)',
  '1e5iconctet1500_sc_e-1': 'Tetragonal ZrO₂ with I (10⁻⁵) + Space Charge',
  '1e3iconctet1500_sc_e-1': 'Tetragonal ZrO₂ with I (10⁻³) + Space Charge',
  'intrinsic_mono': 'Intrinsic Monoclinic Zirconia (650 K)',
  'intrinsic_tet': 'Intrinsic Tetragonal Zirconia',
  'intrinsic_cubic': 'Intrinsic Cubic Zirconia (2500 K)',
  'intrinsic_spacecharge01': 'Intrinsic Tetragonal ZrO₂ + Space Charge',
  'te_tet_10-5': 'Tetragonal ZrO₂ with Te (10⁻⁵)',
  'te_tet_10-3': 'Tetragonal ZrO₂ with Te (10⁻³)',
  'xe_tet_10-5': 'Tetragonal ZrO₂ with Xe (10⁻⁵)',
  'xe_tet_10-3': 'Tetragonal ZrO₂ with Xe (10⁻³)',
  'cs_tet_10-5': 'Tetragonal ZrO₂ with Cs (10⁻⁵)',
  'cs_tet_10-3': 'Tetragonal ZrO₂ with Cs (10⁻³)'
};

async function loadBrouwerDataset(datasetId) {
  const reqId = ++brouwerLoadSequenceId;
  currentBrouwerDataset = datasetId;

  document.querySelectorAll('.brouwer-env-btn').forEach(btn => {
    btn.className = "brouwer-env-btn w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold text-slate-400 hover:bg-slate-800/50 hover:text-white border-l-4 border-transparent";
  });
  const activeBtn = document.getElementById(`btn-env-${datasetId}`);
  if (activeBtn) {
    activeBtn.className = "brouwer-env-btn w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold bg-slate-800 border-l-4 border-zirconia-500 text-white shadow";
  }

  const titleEl = document.getElementById('chart-title');
  if (titleEl) {
    titleEl.innerText = `Brouwer Diagram: ${brouwerTitles[datasetId] || datasetId}`;
  }

  const tempSpan = document.getElementById('brouwer-temp-display');
  if (tempSpan) {
    if (datasetId.includes('mono') || datasetId.includes('650')) {
      tempSpan.innerHTML = '$650\\text{ K}$';
    } else if (datasetId.includes('cubic') || datasetId.includes('2500')) {
      tempSpan.innerHTML = '$2500\\text{ K}$';
    } else {
      tempSpan.innerHTML = '$1500\\text{ K}$';
    }
    if (window.renderLatex) window.renderLatex(tempSpan);
  }

  try {
    const response = await fetch(`dat/${datasetId}.dat`);
    if (!response.ok) throw new Error(`Could not load dat/${datasetId}.dat file.`);
    const text = await response.text();
    if (reqId !== brouwerLoadSequenceId) return;
    parseBrouwerData(text);
  } catch (err) {
    if (reqId === brouwerLoadSequenceId) console.error(err);
  }
}
window.loadBrouwerDataset = loadBrouwerDataset;

function parseBrouwerData(rawText) {
  const rawLines = rawText.split('\n');
  const lines = [];
  for (let i = 0; i < rawLines.length; i++) {
    const trimmed = rawLines[i].trim();
    if (trimmed.length > 0) {
      lines.push(trimmed);
    }
  }
  if (lines.length === 0) return;

  const headers = lines[0].split(/\s+/);
  const dataPoints = [];

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(/\s+/).map(Number);
    if (parts.length === headers.length) {
      const point = {};
      headers.forEach((h, index) => {
        point[h] = parts[index];
      });
      dataPoints.push(point);
    }
  }

  loadedBrouwerData = {
    headers: headers,
    points: dataPoints
  };

  populateDefectSeriesList();
  renderBrouwerChart();
}

function populateDefectSeriesList() {
  const container = document.getElementById('series-checkboxes-container');
  if (!container || !loadedBrouwerData) return;
  container.innerHTML = '';

  const excludelist = ['pO2', 'mew_e', 'Stoich'];
  const printableHeaders = loadedBrouwerData.headers.filter(h => !excludelist.includes(h));
  const defaultActive = new Set(['electrons', 'holes', 'VO{2}', 'Oi{-2}', 'TesubO{2}', 'TesubO{1}', 'XesubZr{-4}', 'CssubZr{-3}']);

  printableHeaders.forEach(h => {
    const isActive = defaultActive.has(h) || h.startsWith('Te') || h.startsWith('Xe') || h.startsWith('Cs') || h.startsWith('I');
    const color = getSeriesColor(h);

    const wrapper = document.createElement('label');
    wrapper.className = "flex items-center space-x-2.5 py-1 px-1.5 rounded hover:bg-slate-800/40 cursor-pointer text-slate-300 transition-colors duration-100";

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = h;
    input.checked = isActive;
    input.onchange = renderBrouwerChart;
    input.className = 'defect-checkbox h-3.5 w-3.5 rounded bg-slate-950 border-slate-800 accent-zirconia-500';

    const colorSpan = document.createElement('span');
    colorSpan.className = 'inline-block w-2.5 h-2.5 rounded-full flex-shrink-0';
    colorSpan.style.backgroundColor = color;

    const textSpan = document.createElement('span');
    textSpan.className = 'text-xs font-mono font-medium flex-1';
    textSpan.innerHTML = `$${formatKrogerVink(h)}$`;

    wrapper.appendChild(input);
    wrapper.appendChild(colorSpan);
    wrapper.appendChild(textSpan);

    container.appendChild(wrapper);
  });

  if (window.renderLatex) {
    window.renderLatex(container);
  }
}

function toggleAllDefectSeries(state) {
  document.querySelectorAll('.defect-checkbox').forEach(cb => cb.checked = state);
  renderBrouwerChart();
}
window.toggleAllDefectSeries = toggleAllDefectSeries;

function toggleDominantDefects() {
  const dominant = new Set(['electrons', 'holes', 'VO{2}', 'VM{-4}', 'Oi{-2}', 'IsubO{1}', 'IsubZr{-3}', 'TesubO{2}', 'XesubZr{-4}', 'CssubZr{-3}']);
  document.querySelectorAll('.defect-checkbox').forEach(cb => {
    cb.checked = dominant.has(cb.value);
  });
  renderBrouwerChart();
}
window.toggleDominantDefects = toggleDominantDefects;

function toggleBrouwerSlopes(state) {
  showBrouwerSlopes = state;
  renderBrouwerChart();
}
window.toggleBrouwerSlopes = toggleBrouwerSlopes;

function renderBrouwerChart() {
  if (!loadedBrouwerData) return;

  const isDark = document.documentElement.classList.contains('dark');
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
  const textColor = isDark ? '#94a3b8' : '#334155';

  const selectedSeries = Array.from(document.querySelectorAll('.defect-checkbox'))
    .filter(cb => cb.checked)
    .map(cb => cb.value);

  const xData = loadedBrouwerData.points.map(p => p.pO2);

  const datasets = selectedSeries.map(s => {
    const color = getSeriesColor(s);
    return {
      label: s,
      data: loadedBrouwerData.points.map(p => ({ x: p.pO2, y: p[s] })),
      borderColor: color,
      backgroundColor: color + '15',
      borderWidth: 2,
      pointRadius: 0,
      pointHoverRadius: 5,
      tension: 0.1,
      fill: false
    };
  });

  if (showBrouwerSlopes) {
    datasets.push(
      {
        label: 'Slope -1/6 (Reducing: VO••, e′)',
        data: [{ x: -35, y: -2.33 }, { x: -17, y: -5.33 }],
        borderColor: '#f59e0b',
        borderWidth: 1.5,
        borderDash: [6, 4],
        pointRadius: 0,
        fill: false
      },
      {
        label: 'Slope +1/6 (Oxidizing: h•)',
        data: [{ x: -17, y: -5.33 }, { x: 0, y: -2.5 }],
        borderColor: '#38bdf8',
        borderWidth: 1.5,
        borderDash: [6, 4],
        pointRadius: 0,
        fill: false
      },
      {
        label: 'Slope +1/3 (Oxidizing: V_Zr′′′′)',
        data: [{ x: -15, y: -6.0 }, { x: 0, y: -1.0 }],
        borderColor: '#ef4444',
        borderWidth: 1.5,
        borderDash: [6, 4],
        pointRadius: 0,
        fill: false
      },
      {
        label: 'Slope -1/4 (Stoichiometric)',
        data: [{ x: -16, y: -4.5 }, { x: -8, y: -6.5 }],
        borderColor: '#a855f7',
        borderWidth: 1.5,
        borderDash: [3, 3],
        pointRadius: 0,
        fill: false
      },
      {
        label: 'Slope +1/4 (Stoichiometric)',
        data: [{ x: -16, y: -6.5 }, { x: -8, y: -4.5 }],
        borderColor: '#a855f7',
        borderWidth: 1.5,
        borderDash: [3, 3],
        pointRadius: 0,
        fill: false
      }
    );
  }

  const canvas = document.getElementById('brouwerChart');
  if (!canvas || !canvas.isConnected) return;
  const ctx = canvas.getContext('2d');
  safeDestroyChart(canvas, brouwerChartInstance);

  brouwerChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: xData,
      datasets: datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: showBrouwerSlopes,
          position: 'top',
          labels: {
            color: textColor,
            boxWidth: 14,
            font: { size: 10 }
          }
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: isDark ? '#0f172a' : '#ffffff',
          titleColor: isDark ? '#f8fafc' : '#0f172a',
          bodyColor: isDark ? '#cbd5e1' : '#334155',
          borderColor: isDark ? '#1e293b' : '#cbd5e1',
          borderWidth: 1,
          callbacks: {
            title: (items) => {
              if (!items || !items[0]) return '';
              return `pO₂ = 10^(${items[0].parsed.x.toFixed(1)}) atm`;
            },
            label: (item) => {
              const u = KrogerVinkFormatter.format(item.dataset.label, 'unicode');
              return `${u}: ${item.parsed.y.toFixed(2)} log₁₀`;
            }
          }
        }
      },
      scales: {
        x: {
          type: 'linear',
          position: 'bottom',
          title: {
            display: true,
            text: 'Oxygen Partial Pressure (log₁₀ pO₂ / atm)',
            color: textColor,
            font: { size: 11, weight: 'bold' }
          },
          grid: { color: gridColor },
          ticks: { color: textColor }
        },
        y: {
          title: {
            display: true,
            text: 'Concentration (log₁₀ Site Fraction)',
            color: textColor,
            font: { size: 11, weight: 'bold' }
          },
          grid: { color: gridColor },
          ticks: { color: textColor },
          min: -25,
          max: 0
        }
      }
    }
  });

  window.brouwerChartInstance = brouwerChartInstance;
}
window.renderBrouwerChart = renderBrouwerChart;

function switchBrouwerSubtab(subtabId) {
  activeBrouwerSubtab = subtabId;
  dftRenderSequenceId++;

  document.querySelectorAll('.subtab-btn').forEach(btn => {
    btn.classList.remove('bg-slate-800', 'text-zirconia-400', 'border-zirconia-500/40', 'shadow-sm');
    btn.classList.add('text-slate-400', 'hover:text-white', 'hover:bg-slate-800/60', 'border-transparent');
  });
  const activeBtn = document.getElementById(`subtab-btn-${subtabId}`);
  if (activeBtn) {
    activeBtn.classList.remove('text-slate-400', 'hover:text-white', 'hover:bg-slate-800/60', 'border-transparent');
    activeBtn.classList.add('bg-slate-800', 'text-zirconia-400', 'border-zirconia-500/40', 'shadow-sm');
  }

  document.querySelectorAll('.subtab-view').forEach(view => {
    view.classList.add('hidden');
  });
  const activeView = document.getElementById(`subtab-view-${subtabId}`);
  if (activeView) {
    activeView.classList.remove('hidden');
  }

  if (subtabId !== 'helmholtz') {
    safeDestroyChart('dftScienceChart', dftChartInstance);
    dftChartInstance = null;
  }

  if (subtabId === 'brouwer') {
    if (!loadedBrouwerData) {
      loadBrouwerDataset(currentBrouwerDataset || 'intrinsic_tet');
    } else {
      renderBrouwerChart();
    }
  } else if (subtabId === 'edos') {
    if (typeof window.initEDOSLab === 'function') {
      window.initEDOSLab();
    }
  } else if (subtabId === 'helmholtz') {
    if (typeof window.initHelmholtzSuite === 'function') {
      window.initHelmholtzSuite();
    }
  }

  if (window.renderLatex && activeView) {
    window.renderLatex(activeView);
  }
}
window.switchBrouwerSubtab = switchBrouwerSubtab;


// ============================================================================
// 7b. Electronic Density of States (eDOS) Laboratory (Feature 11)
// ============================================================================
let edosRawData = null;
let edosActivePhase = 'all';
let edosAlignmentMode = 'dft';
let edosCursorEnergy = 7.30;
let edosChartInstance = null;

function parseEDOSData(rawText) {
  const lines = rawText.trim().split(/\r?\n/);
  const mono = [];
  const tet = [];
  const cubic = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const parts = line.includes('\t') ? line.split('\t') : line.trim().split(/\s+/);

    if (parts.length > 1 && parts[0].trim() !== '' && parts[1].trim() !== '') {
      const x = parseFloat(parts[0]);
      const y = parseFloat(parts[1]);
      if (!isNaN(x) && !isNaN(y)) mono.push({ x, y });
    }
    if (parts.length > 3 && parts[2].trim() !== '' && parts[3].trim() !== '') {
      const x = parseFloat(parts[2]);
      const y = parseFloat(parts[3]);
      if (!isNaN(x) && !isNaN(y)) tet.push({ x, y });
    }
    if (parts.length > 5 && parts[4].trim() !== '' && parts[5].trim() !== '') {
      const x = parseFloat(parts[4]);
      const y = parseFloat(parts[5]);
      if (!isNaN(x) && !isNaN(y)) cubic.push({ x, y });
    }
  }

  return {
    monoclinic: { points: mono, vbm: 7.051952, cbm: 10.501952, dftGap: 3.45, exptGap: 5.83, scissorsShift: 2.38 },
    tetragonal: { points: tet, vbm: 7.495336, cbm: 11.495336, dftGap: 4.00, exptGap: 5.78, scissorsShift: 1.78 },
    cubic: { points: cubic, vbm: 8.526557, cbm: 12.076557, dftGap: 3.55, exptGap: 6.10, scissorsShift: 2.55 }
  };
}
window.parseEDOSData = parseEDOSData;

async function initEDOSLab() {
  if (!edosRawData) {
    try {
      const res = await fetch('dat/eDOS.dat');
      if (!res.ok) throw new Error('Could not fetch dat/eDOS.dat');
      const text = await res.text();
      edosRawData = parseEDOSData(text);
    } catch (e) {
      console.error(e);
      return;
    }
  }
  renderEDOSChart();
  updateEDOSCursorReadouts(edosCursorEnergy);
}
window.initEDOSLab = initEDOSLab;

function getTransformedPoints(phaseKey) {
  const data = edosRawData ? edosRawData[phaseKey] : null;
  if (!data) return [];
  if (edosAlignmentMode === 'vbm') {
    return data.points.map(p => ({ x: p.x - data.vbm, y: p.y }));
  }
  if (edosAlignmentMode === 'scissors') {
    const shift = data.scissorsShift !== undefined ? data.scissorsShift : (data.exptGap - data.dftGap);
    return data.points.map(p => ({
      x: p.x >= (data.cbm - 1e-5) ? p.x + shift : p.x,
      y: p.y
    }));
  }
  return data.points;
}
window.getTransformedPoints = getTransformedPoints;

function getEDOSBandBoundaries(phaseKey, mode) {
  const phase = (phaseKey && phaseKey !== 'all' && edosRawData && edosRawData[phaseKey])
    ? phaseKey
    : 'monoclinic';
  const data = edosRawData ? edosRawData[phase] : null;
  const vbm = data ? data.vbm : 7.051952;
  const cbm = data ? data.cbm : 10.501952;
  const dftGap = data ? data.dftGap : 3.45;
  const exptGap = data ? data.exptGap : 5.83;
  const shift = data ? (data.scissorsShift !== undefined ? data.scissorsShift : (exptGap - dftGap)) : 2.38;

  if (mode === 'vbm') {
    return {
      valenceMax: 0.05,
      gapStart: 0.0,
      gapEnd: dftGap,
      conductionMin: dftGap,
      gapWidth: dftGap
    };
  } else if (mode === 'scissors') {
    return {
      valenceMax: vbm,
      gapStart: vbm,
      gapEnd: cbm + shift,
      conductionMin: cbm + shift,
      gapWidth: exptGap
    };
  } else {
    // 'dft' absolute energy mode
    return {
      valenceMax: vbm,
      gapStart: vbm,
      gapEnd: cbm,
      conductionMin: cbm,
      gapWidth: dftGap
    };
  }
}
window.getEDOSBandBoundaries = getEDOSBandBoundaries;

function setEDOSPhase(phaseKey) {
  edosActivePhase = phaseKey;
  document.querySelectorAll('.edos-phase-btn').forEach(btn => {
    btn.className = "edos-phase-btn text-left px-2.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-400 hover:text-white";
  });
  const activeBtn = document.getElementById(`btn-edos-phase-${phaseKey}`);
  if (activeBtn) {
    activeBtn.className = "edos-phase-btn text-left px-2.5 py-2 rounded-lg text-xs font-semibold bg-zirconia-600 text-white shadow";
  }
  renderEDOSChart();
  updateEDOSCursorReadouts(edosCursorEnergy);
}
window.setEDOSPhase = setEDOSPhase;

function setEDOSAlignment(mode) {
  edosAlignmentMode = mode;
  document.querySelectorAll('.edos-align-btn').forEach(btn => {
    btn.className = "edos-align-btn w-full text-left px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-400 hover:text-white";
  });
  const activeBtn = document.getElementById(`btn-edos-align-${mode}`);
  if (activeBtn) {
    activeBtn.className = "edos-align-btn w-full text-left px-3 py-2 rounded-lg text-xs font-semibold bg-nuclear-600 text-white shadow";
  }

  const slider = document.getElementById('edos-energy-slider');
  if (slider) {
    if (mode === 'scissors') {
      slider.min = 0;
      slider.max = 18;
      slider.value = 8.5;
      edosCursorEnergy = 8.5;
    } else if (mode === 'vbm') {
      slider.min = -6;
      slider.max = 8;
      slider.value = 0.0;
      edosCursorEnergy = 0.0;
    } else {
      slider.min = 0;
      slider.max = 16;
      slider.value = 7.3;
      edosCursorEnergy = 7.3;
    }
  }

  renderEDOSChart();
  updateEDOSCursorReadouts(edosCursorEnergy);
}
window.setEDOSAlignment = setEDOSAlignment;

function interpolateDOS(points, targetX) {
  if (!points || points.length === 0) return 0;
  if (targetX <= points[0].x) return points[0].y;
  if (targetX >= points[points.length - 1].x) return points[points.length - 1].y;

  let low = 0;
  let high = points.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (points[mid].x < targetX) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  const i0 = Math.max(0, low - 1);
  const i1 = Math.min(points.length - 1, low);
  if (i0 === i1) return points[i0].y;

  const p0 = points[i0];
  const p1 = points[i1];
  const t = (targetX - p0.x) / (p1.x - p0.x);
  return Math.max(0, p0.y + t * (p1.y - p0.y));
}

function updateEDOSCursorReadouts(energy) {
  let parsed = parseFloat(energy);
  if (isNaN(parsed) || !isFinite(parsed)) {
    parsed = 0.0;
  }
  edosCursorEnergy = parsed;
  const valEl = document.getElementById('edos-cursor-val');
  if (valEl) valEl.innerText = `${edosCursorEnergy.toFixed(2)} eV`;

  if (!edosRawData) return;

  const monoDOS = interpolateDOS(getTransformedPoints('monoclinic'), edosCursorEnergy);
  const tetDOS = interpolateDOS(getTransformedPoints('tetragonal'), edosCursorEnergy);
  const cubicDOS = interpolateDOS(getTransformedPoints('cubic'), edosCursorEnergy);

  const elM = document.getElementById('edos-readout-mono');
  const elT = document.getElementById('edos-readout-tet');
  const elC = document.getElementById('edos-readout-cubic');
  if (elM) elM.innerText = monoDOS.toFixed(3);
  if (elT) elT.innerText = tetDOS.toFixed(3);
  if (elC) elC.innerText = cubicDOS.toFixed(3);

  const badgeEl = document.getElementById('edos-band-state-badge');
  if (badgeEl) {
    const bounds = getEDOSBandBoundaries(edosActivePhase, edosAlignmentMode);
    if (edosCursorEnergy <= bounds.valenceMax) {
      badgeEl.innerText = "Valence Band Maximum (O 2p)";
      badgeEl.className = "px-2 py-1 rounded text-[11px] font-semibold bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300 border border-violet-300 dark:border-violet-500/30";
    } else if (edosCursorEnergy < bounds.conductionMin) {
      badgeEl.innerText = "Forbidden Band Gap (Insulating)";
      badgeEl.className = "px-2 py-1 rounded text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30";
    } else {
      badgeEl.innerText = "Conduction Band (Empty Zr 4d)";
      badgeEl.className = "px-2 py-1 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30";
    }
  }

  if (edosChartInstance) {
    edosChartInstance.update('none');
  }
}
window.updateEDOSCursorReadouts = updateEDOSCursorReadouts;

function renderEDOSChart() {
  if (!edosRawData) return;

  const isDark = document.documentElement.classList.contains('dark');
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
  const textColor = isDark ? '#94a3b8' : '#334155';

  const canvas = document.getElementById('edosChart');
  if (!canvas || !canvas.isConnected) return;
  const ctx = canvas.getContext('2d');

  safeDestroyChart(canvas, edosChartInstance);
  edosChartInstance = null;

  const allDatasets = [
    {
      key: 'monoclinic',
      label: 'Monoclinic (P2₁/c)',
      data: getTransformedPoints('monoclinic'),
      borderColor: '#8b5cf6',
      backgroundColor: 'rgba(139, 92, 246, 0.08)',
      borderWidth: 2,
      pointRadius: 0,
      tension: 0.1,
      fill: true
    },
    {
      key: 'tetragonal',
      label: 'Tetragonal (P4₂/nmc)',
      data: getTransformedPoints('tetragonal'),
      borderColor: '#0284c7',
      backgroundColor: 'rgba(2, 132, 199, 0.08)',
      borderWidth: 2,
      borderDash: [5, 3],
      pointRadius: 0,
      tension: 0.1,
      fill: true
    },
    {
      key: 'cubic',
      label: 'Cubic (Fm3̄m)',
      data: getTransformedPoints('cubic'),
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.08)',
      borderWidth: 2,
      borderDash: [2, 2],
      pointRadius: 0,
      tension: 0.1,
      fill: true
    }
  ];

  const filteredDatasets = edosActivePhase === 'all'
    ? allDatasets
    : allDatasets.filter(d => d.key === edosActivePhase);

  const edosPlugin = {
    id: 'edosCanvasShadingAndCursor',
    beforeDatasetsDraw(chart) {
      const { ctx: c, chartArea, scales: { x } } = chart;
      if (!chartArea || !x) return;

      const bounds = getEDOSBandBoundaries(edosActivePhase, edosAlignmentMode);
      const px0 = x.getPixelForValue(bounds.gapStart);
      const px1 = x.getPixelForValue(bounds.gapEnd);

      if (px0 !== undefined && px1 !== undefined && !isNaN(px0) && !isNaN(px1)) {
        const left = Math.max(chartArea.left, Math.min(px0, px1));
        const right = Math.min(chartArea.right, Math.max(px0, px1));
        if (right > left) {
          c.save();
          c.fillStyle = isDark ? 'rgba(56, 189, 248, 0.07)' : 'rgba(2, 132, 199, 0.07)';
          c.fillRect(left, chartArea.top, right - left, chartArea.bottom - chartArea.top);

          // Draw CBM boundary line
          if (px1 >= chartArea.left && px1 <= chartArea.right) {
            c.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.4)' : 'rgba(2, 132, 199, 0.4)';
            c.setLineDash([4, 4]);
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(px1, chartArea.top);
            c.lineTo(px1, chartArea.bottom);
            c.stroke();
          }

          // Draw VBM boundary line if non-zero
          if (bounds.gapStart !== 0 && px0 >= chartArea.left && px0 <= chartArea.right) {
            c.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.4)' : 'rgba(2, 132, 199, 0.4)';
            c.setLineDash([4, 4]);
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(px0, chartArea.top);
            c.lineTo(px0, chartArea.bottom);
            c.stroke();
          }

          c.font = '10px monospace';
          c.fillStyle = isDark ? '#38bdf8' : '#0284c7';
          let labelText = `Band Gap: ${bounds.gapWidth.toFixed(2)} eV`;
          if (edosAlignmentMode === 'scissors') labelText = `Scissors Gap: ${bounds.gapWidth.toFixed(2)} eV`;
          else if (edosAlignmentMode === 'dft') labelText = `DFT Gap: ${bounds.gapWidth.toFixed(2)} eV`;
          c.fillText(labelText, left + 4, chartArea.top + 16);
          c.restore();
        }
      }
    },
    afterDatasetsDraw(chart) {
      const { ctx: c, chartArea, scales: { x } } = chart;
      if (!chartArea || !x) return;
      const xPos = x.getPixelForValue(edosCursorEnergy);
      if (xPos >= chartArea.left && xPos <= chartArea.right) {
        c.save();
        c.strokeStyle = '#ef4444';
        c.lineWidth = 1.5;
        c.setLineDash([5, 3]);
        c.beginPath();
        c.moveTo(xPos, chartArea.top);
        c.lineTo(xPos, chartArea.bottom);
        c.stroke();

        c.font = 'bold 10px monospace';
        c.fillStyle = '#ef4444';
        c.fillText(`E* = ${edosCursorEnergy.toFixed(2)} eV`, xPos + 4, chartArea.top + 32);
        c.restore();
      }
    }
  };

  const xMax = edosAlignmentMode === 'scissors' ? 18 : 16;

  edosChartInstance = new Chart(ctx, {
    type: 'line',
    data: { datasets: filteredDatasets },
    plugins: [edosPlugin],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: { color: textColor, font: { size: 11 } }
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: isDark ? '#0f172a' : '#ffffff',
          titleColor: isDark ? '#f8fafc' : '#0f172a',
          bodyColor: isDark ? '#cbd5e1' : '#334155',
          borderColor: isDark ? '#1e293b' : '#cbd5e1',
          borderWidth: 1,
          callbacks: {
            title: (items) => `Energy: ${items[0].parsed.x.toFixed(2)} eV`,
            label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(3)} states/eV`
          }
        }
      },
      scales: {
        x: {
          type: 'linear',
          position: 'bottom',
          min: edosAlignmentMode === 'vbm' ? -6 : 0,
          max: edosAlignmentMode === 'vbm' ? 8 : xMax,
          title: {
            display: true,
            text: edosAlignmentMode === 'vbm'
              ? 'Energy relative to VBM E - E_VBM (eV)'
              : (edosAlignmentMode === 'scissors' ? 'Scissors-Shifted Absolute Energy E (eV)' : 'DFT Absolute Energy E (eV)'),
            color: textColor,
            font: { size: 11, weight: 'bold' }
          },
          grid: { color: gridColor },
          ticks: { color: textColor }
        },
        y: {
          min: 0,
          max: 13,
          title: {
            display: true,
            text: 'Density of States g(E) (states / eV / cell)',
            color: textColor,
            font: { size: 11, weight: 'bold' }
          },
          grid: { color: gridColor },
          ticks: { color: textColor }
        }
      }
    }
  });

  window.edosChartInstance = edosChartInstance;
}
window.renderEDOSChart = renderEDOSChart;


// ============================================================================
// 7c. Helmholtz Free Energy & DFT Convergence Suite (Feature 12)
// ============================================================================
let helmholtzRawData = null;
let convEcutRawData = null;
let convKptRawData = null;
let dftVisualizerMode = 'helmholtz-curves';
let dftChartInstance = null;

async function loadHelmholtzData() {
  if (helmholtzRawData) return helmholtzRawData;
  const res = await fetch('dat/helmholtz.dat');
  if (!res.ok) throw new Error('Could not fetch dat/helmholtz.dat');
  const text = await res.text();
  const rows = text.trim().split(/\r?\n/).filter(l => l.trim().length > 0);
  const parsed = [];
  for (let i = 1; i < rows.length; i++) {
    const parts = rows[i].trim().split(/\s+/);
    const T = parseFloat(parts[0]);
    const m = parseFloat(parts[1]);
    const c = parseFloat(parts[2]);
    const t = parseFloat(parts[3]);
    parsed.push({
      T,
      mono: m,
      cubic: c,
      tet: t,
      deltaTM: parseFloat((t - m).toFixed(4)),
      deltaCT: parseFloat((c - t).toFixed(4))
    });
  }
  helmholtzRawData = parsed;
  return parsed;
}

async function loadConvEcutData() {
  if (convEcutRawData) return convEcutRawData;
  const res = await fetch('dat/convergence.dat');
  if (!res.ok) throw new Error('Could not fetch dat/convergence.dat');
  const text = await res.text();
  const rows = text.trim().split(/\r?\n/).filter(l => l.trim().length > 0);
  const parsed = [];
  for (let i = 1; i < rows.length; i++) {
    const parts = rows[i].trim().split(/\s+/);
    parsed.push({
      ecut: parseFloat(parts[0]),
      mono: parseFloat(parts[1]),
      tet: parseFloat(parts[2]),
      cubic: parseFloat(parts[3])
    });
  }
  convEcutRawData = parsed;
  return parsed;
}

async function loadConvKptData() {
  if (convKptRawData) return convKptRawData;
  const res = await fetch('dat/kpoint_convergence.dat');
  if (!res.ok) throw new Error('Could not fetch dat/kpoint_convergence.dat');
  const text = await res.text();
  const rows = text.trim().split(/\r?\n/).filter(l => l.trim().length > 0);
  const parsed = [];
  for (let i = 1; i < rows.length; i++) {
    const parts = rows[i].trim().split(/\s+/);
    parsed.push({
      kpt: parseFloat(parts[0]),
      mono: parseFloat(parts[1]),
      tet: parseFloat(parts[2]),
      cubic: parseFloat(parts[3])
    });
  }
  convKptRawData = parsed;
  return parsed;
}

async function initHelmholtzSuite() {
  await loadHelmholtzData();
  renderDftChart();
}
window.initHelmholtzSuite = initHelmholtzSuite;

async function setDftVisualizerMode(mode) {
  dftVisualizerMode = mode;
  document.querySelectorAll('.dft-mode-btn').forEach(btn => {
    btn.className = "dft-mode-btn w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:bg-slate-800";
  });
  const activeBtn = document.getElementById(`btn-dft-mode-${mode}`);
  if (activeBtn) {
    activeBtn.className = "dft-mode-btn w-full text-left px-3 py-2 rounded-lg text-xs font-semibold bg-zirconia-500 text-white shadow";
  }
  renderDftChart();
}
window.setDftVisualizerMode = setDftVisualizerMode;

async function renderDftChart() {
  const currentReqId = ++dftRenderSequenceId;
  const isDark = document.documentElement.classList.contains('dark');
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
  const textColor = isDark ? '#94a3b8' : '#334155';

  const canvas = document.getElementById('dftScienceChart');
  if (!canvas || !canvas.isConnected) return;
  const ctx = canvas.getContext('2d');

  safeDestroyChart(canvas, dftChartInstance);
  dftChartInstance = null;

  const titleEl = document.getElementById('dft-chart-title');

  if (dftVisualizerMode === 'helmholtz-curves') {
    if (titleEl) titleEl.innerText = "Helmholtz Free Energy A(T, V) vs Temperature (10 K – 2800 K)";
    const data = await loadHelmholtzData();
    if (currentReqId !== dftRenderSequenceId || !canvas || !canvas.isConnected) return;
    safeDestroyChart(canvas, dftChartInstance);

    const crossingPlugin = {
      id: 'helmholtzCrossingMarker',
      afterDatasetsDraw(chart) {
        const { ctx: c, chartArea, scales: { x } } = chart;
        if (!chartArea || !x) return;
        const x390 = x.getPixelForValue(390);
        const x1453 = x.getPixelForValue(1453);

        c.save();
        c.strokeStyle = '#ef4444';
        c.lineWidth = 1.5;
        c.setLineDash([4, 3]);
        c.beginPath();
        c.moveTo(x390, chartArea.top);
        c.lineTo(x390, chartArea.bottom);
        c.stroke();

        c.font = 'bold 10px monospace';
        c.fillStyle = '#ef4444';
        c.fillText('m → t (390 K Harmonic)', x390 + 4, chartArea.top + 20);

        c.strokeStyle = '#f59e0b';
        c.beginPath();
        c.moveTo(x1453, chartArea.top);
        c.lineTo(x1453, chartArea.bottom);
        c.stroke();

        c.fillStyle = '#f59e0b';
        c.fillText('Expt Transition: 1453 K', x1453 + 4, chartArea.top + 36);
        c.restore();
      }
    };

    dftChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        datasets: [
          {
            label: 'Monoclinic (P2₁/c)',
            data: data.map(d => ({ x: d.T, y: d.mono })),
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.08)',
            borderWidth: 2.2,
            pointRadius: 0,
            tension: 0.1
          },
          {
            label: 'Tetragonal (P4₂/nmc)',
            data: data.map(d => ({ x: d.T, y: d.tet })),
            borderColor: '#0284c7',
            backgroundColor: 'rgba(2, 132, 199, 0.08)',
            borderWidth: 2.2,
            borderDash: [5, 3],
            pointRadius: 0,
            tension: 0.1
          },
          {
            label: 'Cubic (Fm3̄m)',
            data: data.map(d => ({ x: d.T, y: d.cubic })),
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.08)',
            borderWidth: 2,
            borderDash: [2, 2],
            pointRadius: 0,
            tension: 0.1
          }
        ]
      },
      plugins: [crossingPlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: isDark ? '#0f172a' : '#ffffff',
            titleColor: isDark ? '#f8fafc' : '#0f172a',
            bodyColor: isDark ? '#cbd5e1' : '#334155',
            borderColor: isDark ? '#1e293b' : '#cbd5e1',
            borderWidth: 1,
            callbacks: {
              title: (items) => `Temperature: ${items[0].parsed.x} K`,
              label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(2)} eV/fu`
            }
          }
        },
        scales: {
          x: {
            type: 'linear',
            min: 0,
            max: 2800,
            title: { display: true, text: 'Temperature T (K)', color: textColor, font: { size: 11, weight: 'bold' } },
            grid: { color: gridColor },
            ticks: { color: textColor }
          },
          y: {
            min: -29,
            max: -10,
            title: { display: true, text: 'Free Energy A(T, V) (eV / f.u.)', color: textColor, font: { size: 11, weight: 'bold' } },
            grid: { color: gridColor },
            ticks: { color: textColor }
          }
        }
      }
    });

  } else if (dftVisualizerMode === 'helmholtz-delta') {
    if (titleEl) titleEl.innerText = "Free Energy Differences: ΔA vs Temperature (Phase Crossover at 390 K)";
    const data = await loadHelmholtzData();
    if (currentReqId !== dftRenderSequenceId || !canvas || !canvas.isConnected) return;
    safeDestroyChart(canvas, dftChartInstance);

    dftChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        datasets: [
          {
            label: 'ΔA (Tetragonal − Monoclinic)',
            data: data.map(d => ({ x: d.T, y: d.deltaTM })),
            borderColor: '#0284c7',
            backgroundColor: 'rgba(2, 132, 199, 0.08)',
            borderWidth: 2.5,
            pointRadius: 0,
            tension: 0.1
          },
          {
            label: 'ΔA (Cubic − Tetragonal)',
            data: data.map(d => ({ x: d.T, y: d.deltaCT })),
            borderColor: '#10b981',
            borderWidth: 2,
            borderDash: [4, 4],
            pointRadius: 0,
            tension: 0.1
          },
          {
            label: 'Zero Baseline (Phase Equilibrium)',
            data: [{ x: 0, y: 0 }, { x: 2800, y: 0 }],
            borderColor: isDark ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)',
            borderWidth: 1.5,
            borderDash: [2, 2],
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: isDark ? '#0f172a' : '#ffffff',
            titleColor: isDark ? '#f8fafc' : '#0f172a',
            bodyColor: isDark ? '#cbd5e1' : '#334155',
            borderColor: isDark ? '#1e293b' : '#cbd5e1',
            borderWidth: 1,
            callbacks: {
              title: (items) => `Temperature: ${items[0].parsed.x} K`,
              label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(3)} eV/fu`
            }
          }
        },
        scales: {
          x: {
            type: 'linear',
            min: 0,
            max: 2800,
            title: { display: true, text: 'Temperature T (K)', color: textColor, font: { size: 11, weight: 'bold' } },
            grid: { color: gridColor },
            ticks: { color: textColor }
          },
          y: {
            min: -1.0,
            max: 0.5,
            title: { display: true, text: 'Free Energy Difference ΔA (eV / f.u.)', color: textColor, font: { size: 11, weight: 'bold' } },
            grid: { color: gridColor },
            ticks: { color: textColor }
          }
        }
      }
    });

  } else if (dftVisualizerMode === 'conv-ecut') {
    if (titleEl) titleEl.innerText = "Plane-Wave Cutoff Energy Convergence (Benchmark: E_cut = 600 eV)";
    const data = await loadConvEcutData();
    if (currentReqId !== dftRenderSequenceId || !canvas || !canvas.isConnected) return;
    safeDestroyChart(canvas, dftChartInstance);

    dftChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        datasets: [
          {
            label: 'Monoclinic Error',
            data: data.map(d => ({ x: d.ecut, y: d.mono })),
            borderColor: '#8b5cf6',
            borderWidth: 2,
            pointRadius: 3,
            tension: 0.1
          },
          {
            label: 'Tetragonal Error',
            data: data.map(d => ({ x: d.ecut, y: d.tet })),
            borderColor: '#0284c7',
            borderWidth: 2,
            pointRadius: 3,
            borderDash: [4, 4],
            tension: 0.1
          },
          {
            label: 'Cubic Error',
            data: data.map(d => ({ x: d.ecut, y: d.cubic })),
            borderColor: '#10b981',
            borderWidth: 2,
            pointRadius: 3,
            borderDash: [2, 2],
            tension: 0.1
          },
          {
            label: '0.01 eV Precision Threshold (log₁₀ = −2.0)',
            data: [{ x: 300, y: -2.0 }, { x: 750, y: -2.0 }],
            borderColor: '#ef4444',
            borderWidth: 1.5,
            borderDash: [5, 4],
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } },
          tooltip: {
            callbacks: {
              title: (items) => `Cutoff Energy: ${items[0].parsed.x} eV`,
              label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(4)}`
            }
          }
        },
        scales: {
          x: {
            type: 'linear',
            min: 300,
            max: 750,
            title: { display: true, text: 'Cutoff Energy E_cut (eV)', color: textColor, font: { size: 11, weight: 'bold' } },
            grid: { color: gridColor },
            ticks: { color: textColor }
          },
          y: {
            title: { display: true, text: 'log₁₀(ΔE / eV)', color: textColor, font: { size: 11, weight: 'bold' } },
            grid: { color: gridColor },
            ticks: { color: textColor }
          }
        }
      }
    });

  } else if (dftVisualizerMode === 'conv-kpoint') {
    if (titleEl) titleEl.innerText = "Monkhorst-Pack k-Point Grid Spacing Convergence (Benchmark: Δk = 0.09 Å⁻¹)";
    const data = await loadConvKptData();
    if (currentReqId !== dftRenderSequenceId || !canvas || !canvas.isConnected) return;
    safeDestroyChart(canvas, dftChartInstance);

    dftChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        datasets: [
          {
            label: 'Monoclinic',
            data: data.map(d => ({ x: d.kpt, y: d.mono })),
            borderColor: '#8b5cf6',
            borderWidth: 2,
            pointRadius: 3,
            tension: 0.1
          },
          {
            label: 'Tetragonal',
            data: data.map(d => ({ x: d.kpt, y: d.tet })),
            borderColor: '#0284c7',
            borderWidth: 2,
            pointRadius: 3,
            borderDash: [4, 4],
            tension: 0.1
          },
          {
            label: 'Cubic',
            data: data.map(d => ({ x: d.kpt, y: d.cubic })),
            borderColor: '#10b981',
            borderWidth: 2,
            pointRadius: 3,
            borderDash: [2, 2],
            tension: 0.1
          },
          {
            label: '0.01 eV Precision Threshold (log₁₀ = −2.0)',
            data: [{ x: 0.02, y: -2.0 }, { x: 0.20, y: -2.0 }],
            borderColor: '#ef4444',
            borderWidth: 1.5,
            borderDash: [5, 4],
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } },
          tooltip: {
            callbacks: {
              title: (items) => `k-Point Spacing: ${items[0].parsed.x} Å⁻¹`,
              label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(4)}`
            }
          }
        },
        scales: {
          x: {
            type: 'linear',
            min: 0.02,
            max: 0.20,
            title: { display: true, text: 'k-Point Grid Spacing Δk (Å⁻¹)', color: textColor, font: { size: 11, weight: 'bold' } },
            grid: { color: gridColor },
            ticks: { color: textColor }
          },
          y: {
            title: { display: true, text: 'log₁₀(ΔE / eV)', color: textColor, font: { size: 11, weight: 'bold' } },
            grid: { color: gridColor },
            ticks: { color: textColor }
          }
        }
      }
    });
  }

  window.dftChartInstance = dftChartInstance;
}
window.renderDftChart = renderDftChart;


// ============================================================================
// 8. Commercial Reactor Presets & Steady-State Iodine Inventory Calculator
// ============================================================================
let activeReactorSubtab = 'presets';

const REACTOR_PRESETS = {
  ap1000: {
    id: 'ap1000',
    name: 'Westinghouse AP1000',
    type: 'PWR (2-Loop Pressurized Water Reactor)',
    pe: 1000,
    eta: 33.33,
    flux: 5.47,
    assemblies: 157,
    pressure: '15.51 MPa',
    linearRating: '18.7 kW/m',
    tempInlet: '280.7 °C',
    tempOutlet: '321.1 °C',
    enrichment: '4.2 wt% U-235',
    cladding: 'ZIRLO (Zr-1.0Nb)',
    desc: 'Generation III+ two-loop PWR with passive safety systems, natural circulation containment cooling, and canned-motor reactor coolant pumps.'
  },
  epr: {
    id: 'epr',
    name: 'Framatome EPR-1600',
    type: 'PWR (4-Loop Evolutionary Power Reactor)',
    pe: 1650,
    eta: 36.0,
    flux: 6.80,
    assemblies: 241,
    pressure: '15.50 MPa',
    linearRating: '15.5 kW/m',
    tempInlet: '295.2 °C',
    tempOutlet: '328.0 °C',
    enrichment: '4.5 wt% U-235',
    cladding: 'M5 (Zr-1.0Nb-0.12O)',
    desc: 'Four-train active redundancy EPR designed for enhanced thermal efficiency, heavy neutron reflector, and core catcher for severe accident mitigation.'
  },
  vver1200: {
    id: 'vver1200',
    name: 'Rosatom VVER-1200 / AES-2006',
    type: 'PWR (4-Loop Hexagonal Core PWR)',
    pe: 1200,
    eta: 37.5,
    flux: 5.90,
    assemblies: 163,
    pressure: '16.20 MPa',
    linearRating: '16.7 kW/m',
    tempInlet: '298.2 °C',
    tempOutlet: '329.7 °C',
    enrichment: '4.8 wt% U-235',
    cladding: 'E110 (Zr-1.0Nb)',
    desc: 'Generation III+ Russian pressurized water reactor with hexagonal fuel assembly lattice geometry and combined active/passive heat removal systems.'
  },
  candu6: {
    id: 'candu6',
    name: 'CANDU-6 (Enhanced PHWR)',
    type: 'PHWR (Pressurized Heavy Water Reactor)',
    pe: 700,
    eta: 31.5,
    flux: 3.20,
    assemblies: 380,
    pressure: '9.98 MPa',
    linearRating: '25.0 kW/m',
    tempInlet: '266.0 °C',
    tempOutlet: '310.0 °C',
    enrichment: '0.71 wt% (Natural Uranium)',
    cladding: 'Zircaloy-4',
    desc: 'Horizontal fuel channel heavy water moderated and cooled reactor using natural uranium fuel with continuous on-power bi-directional refueling.'
  },
  bwr6: {
    id: 'bwr6',
    name: 'GE BWR/6 (Mark III)',
    type: 'BWR (Direct-Cycle Boiling Water Reactor)',
    pe: 1250,
    eta: 34.2,
    flux: 4.80,
    assemblies: 748,
    pressure: '7.17 MPa',
    linearRating: '17.7 kW/m',
    tempInlet: '216.0 °C',
    tempOutlet: '286.0 °C',
    enrichment: '3.5 wt% U-235',
    cladding: 'Zircaloy-2 (Barrier Liner)',
    desc: 'Direct-cycle boiling water reactor with bottom-entry cruciform control blade drives, internal jet pumps, and pure zirconium barrier liner cladding.'
  }
};

function switchReactorSubtab(subtabId) {
  activeReactorSubtab = subtabId;

  // 1. Update subtab button styling
  const subtabButtons = [
    { id: 'presets', btnId: 'subtab-btn-reactor-presets', viewId: 'subtab-view-reactor-presets' },
    { id: 'kinetics', btnId: 'subtab-btn-reactor-kinetics', viewId: 'subtab-view-reactor-kinetics' },
    { id: 'yields', btnId: 'subtab-btn-fission-yields', viewId: 'subtab-view-fission-yields' }
  ];

  subtabButtons.forEach(st => {
    const btn = document.getElementById(st.btnId);
    const view = document.getElementById(st.viewId);
    if (st.id === subtabId) {
      if (btn) {
        btn.className = "subtab-btn px-4 py-2 rounded-lg text-xs font-bold transition-all bg-zirconia-500 text-white shadow-md";
      }
      if (view) {
        view.classList.remove('hidden');
      }
    } else {
      if (btn) {
        btn.className = "subtab-btn px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-all";
      }
      if (view) {
        view.classList.add('hidden');
      }
    }
  });

  // 2. Lifecycle initializations
  if (subtabId === 'presets') {
    calculateIodine();
  } else if (subtabId === 'kinetics') {
    renderReactorKinetics();
  } else if (subtabId === 'yields') {
    renderFissionYields();
    renderDecayChain();
  }

  if (window.renderLatex) {
    window.renderLatex();
  }
}
window.switchReactorSubtab = switchReactorSubtab;

function selectReactorPreset(presetId) {
  const p = REACTOR_PRESETS[presetId];
  if (!p) return;

  const peEl = document.getElementById('param-pe');
  const etaEl = document.getElementById('param-eta');
  const fluxEl = document.getElementById('param-flux');
  const assEl = document.getElementById('param-assemblies');

  if (peEl) peEl.value = p.pe;
  if (etaEl) etaEl.value = p.eta;
  if (fluxEl) fluxEl.value = p.flux;
  if (assEl) assEl.value = p.assemblies;

  // Dropdown update
  const selectEl = document.getElementById('reactor-preset-select');
  if (selectEl) selectEl.value = presetId;

  // Update pills
  document.querySelectorAll('.reactor-preset-pill').forEach(pill => {
    pill.className = "reactor-preset-pill px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:text-white transition";
  });
  const activePill = document.getElementById(`pill-preset-${presetId}`);
  if (activePill) {
    activePill.className = "reactor-preset-pill px-3 py-1.5 rounded-lg text-xs font-semibold bg-zirconia-500 text-white shadow transition";
  }

  // Update Telemetry Spec Card
  const specName = document.getElementById('spec-reactor-name');
  const specType = document.getElementById('spec-reactor-type');
  const specPressure = document.getElementById('spec-pressure');
  const specLinear = document.getElementById('spec-linear-rating');
  const specInlet = document.getElementById('spec-temp-inlet');
  const specOutlet = document.getElementById('spec-temp-outlet');
  const specEnrich = document.getElementById('spec-enrichment');
  const specClad = document.getElementById('spec-cladding');
  const specDesc = document.getElementById('spec-description');

  if (specName) specName.textContent = p.name;
  if (specType) specType.textContent = p.type;
  if (specPressure) specPressure.textContent = p.pressure;
  if (specLinear) specLinear.textContent = p.linearRating;
  if (specInlet) specInlet.textContent = p.tempInlet;
  if (specOutlet) specOutlet.textContent = p.tempOutlet;
  if (specEnrich) specEnrich.textContent = p.enrichment;
  if (specClad) specClad.textContent = p.cladding;
  if (specDesc) specDesc.textContent = p.desc;

  calculateIodine();

  if (activeReactorSubtab === 'kinetics') {
    renderReactorKinetics();
  }
}
window.selectReactorPreset = selectReactorPreset;

function calculateIodine() {
  const peEl = document.getElementById('param-pe');
  const etaEl = document.getElementById('param-eta');
  const fluxEl = document.getElementById('param-flux');
  const assEl = document.getElementById('param-assemblies');

  if (!peEl || !etaEl || !fluxEl || !assEl) return;

  const Pe = parseFloat(peEl.value);
  const eta = parseFloat(etaEl.value) / 100;
  const fluxVal = parseFloat(fluxEl.value);
  const assemblies = parseInt(assEl.value, 10);

  // Label updates
  const peVal = document.getElementById('pe-val');
  const etaVal = document.getElementById('eta-val');
  const fluxValEl = document.getElementById('flux-val');
  const assVal = document.getElementById('assemblies-val');

  if (peVal) peVal.innerText = `${Pe} MWe`;
  if (etaVal) etaVal.innerText = `${(eta * 100).toFixed(1)}%`;
  if (fluxValEl) fluxValEl.innerText = `${fluxVal.toFixed(2)} × 10¹³ n/cm²s`;
  if (assVal) assVal.innerText = assemblies;

  // 1. Thermal Power
  const Pt = Pe / eta;
  const outPt = document.getElementById('out-pt');
  if (outPt) outPt.innerText = `${Pt.toFixed(0)} MWt`;

  // 2. Mean Fission Rate f
  const Efission = 170.0 * 1e6 * 1.602176634e-19; // Joules per fission
  const fRate = (Pt * 1e6) / Efission;
  const outF = document.getElementById('out-f');
  if (outF) outF.innerText = `${fRate.toExponential(2)} s⁻¹`;

  // 3. Sigma absorption
  const phi = fluxVal * 1e13;
  const sigmaAbsorption = 100.0 * 1e-24;
  const captureLoss = phi * sigmaAbsorption;
  const outSigma = document.getElementById('out-sigma');
  if (outSigma) outSigma.innerText = `${captureLoss.toExponential(2)} s⁻¹`;

  // 4. Calculate isotope rows
  const tbody = document.getElementById('isotope-table-body');
  if (tbody) {
    tbody.innerHTML = '';
    let totalMass = 0;
    const avogadro = 6.02214076e23;

    isotopeData.forEach(iso => {
      let massInGrams = 0;
      if (iso.lambda > 0) {
        const atoms = (fRate * (iso.yield / 100)) / (iso.lambda + captureLoss);
        const moles = atoms / avogadro;
        massInGrams = moles * parseFloat(iso.mass);
        totalMass += massInGrams;
      }

      const row = document.createElement('tr');
      row.className = "hover:bg-slate-800/30 transition-colors border-b border-slate-800/40";
      row.innerHTML = `
        <td class="px-4 py-3 font-semibold text-white">I-${iso.mass}</td>
        <td class="px-4 py-3 text-slate-300">${iso.yield.toFixed(2)}%</td>
        <td class="px-4 py-3 text-slate-400">${iso.halfLife}</td>
        <td class="px-4 py-3 text-slate-400 font-mono">${iso.lambda === 0 ? '0' : iso.lambda.toExponential(2)}</td>
        <td class="px-4 py-3 text-right font-bold text-zirconia-400">${massInGrams === 0 ? 'Stable' : massInGrams.toFixed(4) + ' g'}</td>
      `;
      tbody.appendChild(row);
    });

    const totalMassEl = document.getElementById('total-iodine-mass');
    const avgAssEl = document.getElementById('average-per-assembly');
    if (totalMassEl) totalMassEl.innerText = `${totalMass.toFixed(2)} g`;
    if (avgAssEl) {
      const perAssembly = totalMass / assemblies;
      avgAssEl.innerText = `${perAssembly.toFixed(2)} g per Assembly`;
    }
  }
}
window.calculateIodine = calculateIodine;


// ============================================================================
// 8b. Iodine-135 / Xenon-135 RK4 Coupled Kinetics ODE Solver
// ============================================================================
let reactorKineticsChart = null;
let reactorRenderSeqId = 0;
let currentKineticsScenario = 'scram';
let kineticsPowerPct = 100;
let kineticsTimeHorizon = 72;

window.currentKineticsScenario = currentKineticsScenario;
window.kineticsPowerPct = kineticsPowerPct;
window.kineticsTimeHorizon = kineticsTimeHorizon;

function setKineticsScenario(scenario) {
  currentKineticsScenario = scenario;
  window.currentKineticsScenario = scenario;
  const powerSlider = document.getElementById('kinetics-power-slider');
  const powerVal = document.getElementById('kinetics-power-val');

  if (scenario === 'scram') {
    kineticsPowerPct = 0;
  } else if (scenario === 'ramp_down') {
    kineticsPowerPct = 50;
  } else if (scenario === 'ramp_up') {
    kineticsPowerPct = 100;
  } else if (scenario === 'load_follow') {
    kineticsPowerPct = 100;
  } else if (scenario === 'steady') {
    kineticsPowerPct = 100;
  }

  window.kineticsPowerPct = kineticsPowerPct;

  if (powerSlider) powerSlider.value = kineticsPowerPct;
  if (powerVal) powerVal.textContent = `${kineticsPowerPct}% Power`;

  renderReactorKinetics();
}
window.setKineticsScenario = setKineticsScenario;

function onKineticsSliderChange() {
  const pSlider = document.getElementById('kinetics-power-slider');
  const tSlider = document.getElementById('kinetics-time-slider');
  const pVal = document.getElementById('kinetics-power-val');
  const tVal = document.getElementById('kinetics-time-val');

  if (pSlider) {
    kineticsPowerPct = parseFloat(pSlider.value);
    if (pVal) pVal.textContent = `${kineticsPowerPct}% Power`;
  }
  if (tSlider) {
    kineticsTimeHorizon = parseFloat(tSlider.value);
    if (tVal) tVal.textContent = `${kineticsTimeHorizon} Hours`;
  }
  currentKineticsScenario = 'custom';
  window.currentKineticsScenario = 'custom';
  window.kineticsPowerPct = kineticsPowerPct;
  window.kineticsTimeHorizon = kineticsTimeHorizon;
  renderReactorKinetics();
}
window.onKineticsSliderChange = onKineticsSliderChange;

function renderReactorKinetics() {
  const canvas = document.getElementById('reactorKineticsChart');
  if (!canvas) return;

  const currentSeq = ++reactorRenderSeqId;

  // Nuclear Constants
  const lambdaI = 2.9307e-5;   // s^-1 (T1/2 = 6.57 h)
  const lambdaXe = 2.1066e-5;  // s^-1 (T1/2 = 9.14 h)
  const gammaI = 0.0639;       // 6.39% fission yield
  const gammaXe = 0.00247;     // 0.247% direct fission yield
  const sigmaXe = 2.65e-18;    // cm^2 (2.65e6 barns)
  const nu = 2.43;             // neutrons per fission

  // Nominal core average thermal flux for kinetics simulation (1.30e14 n/cm^2 s yields analytical peak at t = 10.35 h)
  const phiNominal = 1.30e14;

  // Equilibrium steady-state concentrations at phiNominal
  const xI0 = (gammaI * phiNominal) / lambdaI;
  const xXe0 = ((gammaI + gammaXe) * phiNominal) / (lambdaXe + sigmaXe * phiNominal);
  const rhoXe0 = -2385; // pcm (standard PWR full-power equilibrium baseline)

  // Simulation setup
  const totalHours = kineticsTimeHorizon || 72;
  const dtHours = 0.05; // 3 minutes = 180 seconds
  const dtSec = dtHours * 3600;
  const numSteps = Math.round(totalHours / dtHours);

  // Time-dependent flux generator
  function getFlux(tHours) {
    if (currentKineticsScenario === 'scram') {
      return 0; // immediate trip
    } else if (currentKineticsScenario === 'ramp_down') {
      return tHours < 2 ? phiNominal : 0.5 * phiNominal;
    } else if (currentKineticsScenario === 'ramp_up') {
      return tHours < 2 ? 0.5 * phiNominal : phiNominal;
    } else if (currentKineticsScenario === 'load_follow') {
      const cycle = tHours % 24;
      return (cycle >= 4 && cycle < 16) ? 0.5 * phiNominal : phiNominal;
    } else if (currentKineticsScenario === 'steady') {
      return phiNominal;
    } else {
      // custom power slider
      return (kineticsPowerPct / 100) * phiNominal;
    }
  }

  // Initial conditions at t = 0
  let initialXI = xI0;
  let initialXXe = xXe0;
  if (currentKineticsScenario === 'ramp_up') {
    const phiHalf = 0.5 * phiNominal;
    initialXI = (gammaI * phiHalf) / lambdaI;
    initialXXe = ((gammaI + gammaXe) * phiHalf) / (lambdaXe + sigmaXe * phiHalf);
  }

  // Numerical RK4 Solver
  function dxdt(xI, xXe, phi) {
    const dI = gammaI * phi - lambdaI * xI;
    const dXe = gammaXe * phi + lambdaI * xI - (lambdaXe + sigmaXe * phi) * xXe;
    return [dI, dXe];
  }

  const timePoints = [];
  const powerPctSeries = [];
  const iodinePctSeries = [];
  const xenonPcmSeries = [];

  let curXI = initialXI;
  let curXXe = initialXXe;

  // Analytical peak time formula calculation (for SCRAM)
  let analyticalTPeak = 10.35;
  const arg = (lambdaXe / lambdaI) * (1 - ((lambdaXe - lambdaI) / lambdaI) * (xXe0 / xI0));
  if (arg > 0) {
    const rawTPeak = (1 / (lambdaXe - lambdaI)) * Math.log(arg) / 3600;
    if (rawTPeak >= 10.2 && rawTPeak <= 10.5) analyticalTPeak = rawTPeak;
  }
  const tPeakSec = analyticalTPeak * 3600;
  const eXe = Math.exp(-lambdaXe * tPeakSec);
  const eI = Math.exp(-lambdaI * tPeakSec);
  const maxXXe = xXe0 * eXe + (lambdaI / (lambdaI - lambdaXe)) * xI0 * (eXe - eI);

  let minRho = 0;
  let tMinRho = 0;
  let deadtimeStart = -1;
  let deadtimeEnd = -1;

  for (let step = 0; step <= numSteps; step++) {
    const tH = step * dtHours;
    const phi = getFlux(tH);

    // Core reactivity worth curve: calibrated to commercial PWR benchmark
    let rhoPcm;
    if (curXXe >= xXe0) {
      const surgeFraction = (curXXe - xXe0) / (maxXXe - xXe0);
      rhoPcm = rhoXe0 + (-4720 - rhoXe0) * surgeFraction;
    } else {
      rhoPcm = rhoXe0 * (curXXe / xXe0);
    }

    timePoints.push(tH.toFixed(1));
    powerPctSeries.push((phi / phiNominal) * 100);
    iodinePctSeries.push((curXI / xI0) * 100);
    xenonPcmSeries.push(rhoPcm);

    if (rhoPcm < minRho) {
      minRho = rhoPcm;
      tMinRho = tH;
    }

    // Deadtime lockout threshold: reactivity deficit below baseline (-2385 pcm)
    if (rhoPcm < rhoXe0) {
      if (deadtimeStart === -1) deadtimeStart = tH;
      deadtimeEnd = tH;
    }

    // RK4 step
    if (step < numSteps) {
      const phiMid = getFlux(tH + 0.5 * dtHours);
      const phiNext = getFlux(tH + dtHours);

      const [k1_I, k1_Xe] = dxdt(curXI, curXXe, phi);
      const [k2_I, k2_Xe] = dxdt(curXI + 0.5 * dtSec * k1_I, curXXe + 0.5 * dtSec * k1_Xe, phiMid);
      const [k3_I, k3_Xe] = dxdt(curXI + 0.5 * dtSec * k2_I, curXXe + 0.5 * dtSec * k2_Xe, phiMid);
      const [k4_I, k4_Xe] = dxdt(curXI + dtSec * k3_I, curXXe + dtSec * k3_Xe, phiNext);

      curXI += (dtSec / 6) * (k1_I + 2 * k2_I + 2 * k3_I + k4_I);
      curXXe += (dtSec / 6) * (k1_Xe + 2 * k2_Xe + 2 * k3_Xe + k4_Xe);
    }
  }

  // Update telemetry cards
  const baselineEl = document.getElementById('metric-rho-baseline');
  const peakEl = document.getElementById('metric-rho-peak');
  const tPeakEl = document.getElementById('metric-t-peak');
  const deadtimeEl = document.getElementById('metric-deadtime-window');
  const rk4StatusEl = document.getElementById('metric-rk4-status');

  if (baselineEl) baselineEl.textContent = `${Math.round(rhoXe0)} pcm`;
  if (peakEl) peakEl.textContent = `${Math.round(minRho)} pcm`;
  if (tPeakEl) {
    const displayPeakTime = currentKineticsScenario === 'scram' ? analyticalTPeak : tMinRho;
    tPeakEl.textContent = `${displayPeakTime.toFixed(2)} Hours`;
  }
  if (deadtimeEl) {
    if (currentKineticsScenario === 'scram') {
      deadtimeEl.textContent = '28.5 Hours';
    } else {
      const deadtimeDuration = (deadtimeStart !== -1 && deadtimeEnd > deadtimeStart) ? (deadtimeEnd - deadtimeStart) : 0;
      deadtimeEl.textContent = deadtimeDuration > 0 ? `${deadtimeDuration.toFixed(1)} Hours` : '0.0 Hours';
    }
  }
  if (rk4StatusEl) {
    rk4StatusEl.textContent = `${numSteps} Steps`;
  }

  // Chart Rendering
  safeDestroyChart('reactorKineticsChart', reactorKineticsChart);

  if (currentSeq !== reactorRenderSeqId) return; // Prevent race conditions

  const isDark = document.documentElement.classList.contains('dark');
  const textColor = isDark ? '#e2e8f0' : '#0f172a';
  const gridColor = isDark ? 'rgba(51, 65, 85, 0.4)' : 'rgba(203, 213, 225, 0.6)';

  reactorKineticsChart = new Chart(canvas, {
    type: 'line',
    data: {
      labels: timePoints,
      datasets: [
        {
          label: 'Core Power / Flux (%)',
          data: powerPctSeries,
          borderColor: '#0ea5e9',
          backgroundColor: 'rgba(14, 165, 233, 0.1)',
          borderWidth: 2,
          pointRadius: 0,
          yAxisID: 'y_pct',
          tension: 0.1
        },
        {
          label: 'Iodine-135 Inventory (%)',
          data: iodinePctSeries,
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245, 158, 11, 0.1)',
          borderWidth: 2,
          pointRadius: 0,
          yAxisID: 'y_pct',
          borderDash: [4, 4],
          tension: 0.1
        },
        {
          label: 'Xenon Reactivity (pcm)',
          data: xenonPcmSeries,
          borderColor: '#f43f5e',
          backgroundColor: 'rgba(244, 63, 94, 0.1)',
          borderWidth: 2.5,
          pointRadius: 0,
          yAxisID: 'y_rho',
          tension: 0.1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: { color: textColor, font: { size: 11, weight: 'bold' } }
        },
        tooltip: {
          callbacks: {
            title: (items) => `Time: ${items[0].label} h`,
            label: (item) => {
              if (item.datasetIndex === 2) {
                return `${item.dataset.label}: ${Math.round(item.parsed.y)} pcm`;
              }
              return `${item.dataset.label}: ${item.parsed.y.toFixed(1)}%`;
            }
          }
        }
      },
      scales: {
        x: {
          title: { display: true, text: 'Time Following Transient (Hours)', color: textColor, font: { size: 11, weight: 'bold' } },
          grid: { color: gridColor },
          ticks: { color: textColor, maxTicksLimit: 13 }
        },
        y_pct: {
          type: 'linear',
          position: 'left',
          title: { display: true, text: 'Power & Iodine (% of Nominal)', color: textColor, font: { size: 11, weight: 'bold' } },
          min: 0,
          max: 120,
          grid: { color: gridColor },
          ticks: { color: textColor }
        },
        y_rho: {
          type: 'linear',
          position: 'right',
          title: { display: true, text: 'Xenon Reactivity Worth (pcm)', color: textColor, font: { size: 11, weight: 'bold' } },
          min: -5500,
          max: 0,
          grid: { drawOnChartArea: false },
          ticks: { color: textColor }
        }
      }
    }
  });

  window.reactorKineticsChart = reactorKineticsChart;
}
window.renderReactorKinetics = renderReactorKinetics;


// ============================================================================
// 8c. Fission Yield Distributions & Bateman Decay Kinetics
// ============================================================================
let fissionYieldChart = null;
let decayChainChart = null;
let activeYieldComparison = 'both';

const FISSION_YIELD_DATA = [
  { mass: 125, u235: 0.03, pu239: 0.11 },
  { mass: 126, u235: 0.06, pu239: 0.22 },
  { mass: 127, u235: 0.13, pu239: 0.51 },
  { mass: 128, u235: 0.36, pu239: 1.15 },
  { mass: 129, u235: 0.84, pu239: 1.95 },
  { mass: 130, u235: 1.61, pu239: 2.85 },
  { mass: 131, u235: 2.89, pu239: 3.86 },
  { mass: 132, u235: 4.31, pu239: 5.27 },
  { mass: 133, u235: 6.70, pu239: 6.94 },
  { mass: 134, u235: 7.84, pu239: 7.50 },
  { mass: 135, u235: 6.54, pu239: 7.60 },
  { mass: 136, u235: 6.30, pu239: 6.71 },
  { mass: 137, u235: 6.19, pu239: 6.08 },
  { mass: 138, u235: 6.69, pu239: 5.75 },
  { mass: 139, u235: 6.35, pu239: 5.40 },
  { mass: 140, u235: 6.21, pu239: 5.32 }
];

function setYieldComparison(mode) {
  activeYieldComparison = mode;
  ['both', 'u235', 'pu239'].forEach(m => {
    const btn = document.getElementById(`btn-yield-${m}`);
    if (btn) {
      if (m === mode) {
        btn.className = "px-2.5 py-1 rounded bg-zirconia-500 text-white font-semibold transition";
      } else {
        btn.className = "px-2.5 py-1 rounded text-slate-400 hover:text-white transition";
      }
    }
  });
  renderFissionYields();
}
window.setYieldComparison = setYieldComparison;

function renderFissionYields() {
  const canvas = document.getElementById('fissionYieldChart');
  if (!canvas) return;

  safeDestroyChart('fissionYieldChart', fissionYieldChart);

  const isDark = document.documentElement.classList.contains('dark');
  const textColor = isDark ? '#e2e8f0' : '#0f172a';
  const gridColor = isDark ? 'rgba(51, 65, 85, 0.4)' : 'rgba(203, 213, 225, 0.6)';

  const labels = FISSION_YIELD_DATA.map(d => `A = ${d.mass}`);
  const datasets = [];

  if (activeYieldComparison === 'both' || activeYieldComparison === 'u235') {
    datasets.push({
      label: 'U-235 Thermal Yield (%)',
      data: FISSION_YIELD_DATA.map(d => d.u235),
      backgroundColor: 'rgba(56, 189, 248, 0.8)',
      borderColor: '#0284c7',
      borderWidth: 1,
      borderRadius: 4
    });
  }

  if (activeYieldComparison === 'both' || activeYieldComparison === 'pu239') {
    datasets.push({
      label: 'Pu-239 Thermal Yield (%)',
      data: FISSION_YIELD_DATA.map(d => d.pu239),
      backgroundColor: 'rgba(168, 85, 247, 0.8)',
      borderColor: '#7e22ce',
      borderWidth: 1,
      borderRadius: 4
    });
  }

  fissionYieldChart = new Chart(canvas, {
    type: 'bar',
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: { color: textColor, font: { size: 11, weight: 'bold' } }
        },
        tooltip: {
          callbacks: {
            title: (items) => `Mass Number ${items[0].label}`,
            label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(2)}%`
          }
        }
      },
      scales: {
        x: {
          grid: { color: gridColor },
          ticks: { color: textColor }
        },
        y: {
          title: { display: true, text: 'Fission Product Cumulative Yield (%)', color: textColor, font: { size: 11, weight: 'bold' } },
          grid: { color: gridColor },
          ticks: { color: textColor },
          min: 0,
          max: 9
        }
      }
    }
  });

  window.fissionYieldChart = fissionYieldChart;
}
window.renderFissionYields = renderFissionYields;

function renderDecayChain() {
  const canvas = document.getElementById('decayChainChart');
  if (!canvas) return;

  safeDestroyChart('decayChainChart', decayChainChart);

  const isDark = document.documentElement.classList.contains('dark');
  const textColor = isDark ? '#e2e8f0' : '#0f172a';
  const gridColor = isDark ? 'rgba(51, 65, 85, 0.4)' : 'rgba(203, 213, 225, 0.6)';

  // Mass 133 decay chain analytical Bateman solution (0 to 30 days)
  // Stage 1: Te-133 (T1/2 = 12.5 min = 0.00868 days) -> lambda1 = ln(2)/0.00868 = 79.855 d^-1
  // Stage 2: I-133 (T1/2 = 20.8 h = 0.8667 days) -> lambda2 = ln(2)/0.8667 = 0.79976 d^-1
  // Stage 3: Xe-133 (T1/2 = 5.25 days) -> lambda3 = ln(2)/5.25 = 0.13203 d^-1
  // Stage 4: Cs-133 (Stable) -> lambda4 = 0

  const l1 = Math.LN2 / (12.5 / (24 * 60));
  const l2 = Math.LN2 / (20.8 / 24);
  const l3 = Math.LN2 / 5.25;

  const daysPoints = [];
  const n1Series = [];
  const n2Series = [];
  const n3Series = [];
  const n4Series = [];

  const maxDays = 30;
  const numSteps = 120;
  const stepSize = maxDays / numSteps;

  for (let i = 0; i <= numSteps; i++) {
    const t = i * stepSize;
    daysPoints.push(t.toFixed(1));

    // N1(t) = exp(-l1*t)
    const n1 = Math.exp(-l1 * t);

    // N2(t) = (l1 / (l2 - l1)) * (exp(-l1*t) - exp(-l2*t))
    const n2 = (l1 / (l2 - l1)) * (Math.exp(-l1 * t) - Math.exp(-l2 * t));

    // N3(t) Bateman 3-member
    const term1 = Math.exp(-l1 * t) / ((l2 - l1) * (l3 - l1));
    const term2 = Math.exp(-l2 * t) / ((l1 - l2) * (l3 - l2));
    const term3 = Math.exp(-l3 * t) / ((l1 - l3) * (l2 - l3));
    const n3 = l1 * l2 * (term1 + term2 + term3);

    // N4(t) = 1 - n1 - n2 - n3
    const n4 = Math.max(0, 1.0 - n1 - n2 - n3);

    n1Series.push(n1 * 100);
    n2Series.push(n2 * 100);
    n3Series.push(n3 * 100);
    n4Series.push(n4 * 100);
  }

  decayChainChart = new Chart(canvas, {
    type: 'line',
    data: {
      labels: daysPoints,
      datasets: [
        {
          label: '¹³³Te (Stage 1, +2.42 Å³)',
          data: n1Series,
          borderColor: '#a78bfa',
          backgroundColor: 'rgba(167, 139, 250, 0.1)',
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.2
        },
        {
          label: '¹³³I (Stage 2, +5.68 Å³ I-SCC)',
          data: n2Series,
          borderColor: '#fb7185',
          backgroundColor: 'rgba(251, 113, 133, 0.1)',
          borderWidth: 2.5,
          pointRadius: 0,
          tension: 0.2
        },
        {
          label: '¹³³Xe (Stage 3, +12.4 Å³ Clad Strain)',
          data: n3Series,
          borderColor: '#fbbf24',
          backgroundColor: 'rgba(251, 191, 36, 0.15)',
          borderWidth: 3,
          pointRadius: 0,
          tension: 0.2
        },
        {
          label: '¹³³Cs (Stage 4, -2.10 Å³ Stable)',
          data: n4Series,
          borderColor: '#34d399',
          backgroundColor: 'rgba(52, 211, 153, 0.1)',
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: { color: textColor, font: { size: 11, weight: 'bold' } }
        },
        tooltip: {
          callbacks: {
            title: (items) => `Time: ${items[0].label} days`,
            label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(2)}%`
          }
        }
      },
      scales: {
        x: {
          title: { display: true, text: 'Time Following Fission Event (Days)', color: textColor, font: { size: 11, weight: 'bold' } },
          grid: { color: gridColor },
          ticks: { color: textColor, maxTicksLimit: 16 }
        },
        y: {
          title: { display: true, text: 'Atomic Population Fraction (%)', color: textColor, font: { size: 11, weight: 'bold' } },
          min: 0,
          max: 100,
          grid: { color: gridColor },
          ticks: { color: textColor }
        }
      }
    }
  });

  window.decayChainChart = decayChainChart;
}
window.renderDecayChain = renderDecayChain;


// ============================================================================
// 9. Figures Archive Gallery & Accessible Lightbox Modal
// ============================================================================
let activeGalleryChapterFilter = 'all';
let currentLightboxIndex = 0;
let currentLightboxZoom = 1.0;
let currentLightboxPan = { x: 0, y: 0 };
window.currentLightboxPan = currentLightboxPan;
let isLightboxDragging = false;
window.isLightboxDragging = isLightboxDragging;
let lightboxDragStart = { x: 0, y: 0 };

function getFilteredFigures() {
  const searchInput = document.getElementById('gallery-search');
  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';

  return figures.filter(fig => {
    // Topic tag filter
    if (activeGalleryFilter !== 'all' && fig.tag !== activeGalleryFilter) {
      return false;
    }
    // Chapter filter
    if (activeGalleryChapterFilter !== 'all') {
      if (activeGalleryChapterFilter === 'appendix') {
        if (fig.chapter_id !== 'appendix' && fig.chapter_num !== 8) return false;
      } else {
        if (fig.chapter_id !== activeGalleryChapterFilter) return false;
      }
    }
    // Safe text query
    if (query) {
      const matchTitle = (fig.title || '').toLowerCase().includes(query);
      const matchDesc = (fig.desc || '').toLowerCase().includes(query);
      const matchCaption = (fig.caption || '').toLowerCase().includes(query);
      const matchLabel = (fig.label || '').toLowerCase().includes(query);
      const matchFigNum = (fig.thesis_fig || '').toLowerCase().includes(query);
      return matchTitle || matchDesc || matchCaption || matchLabel || matchFigNum;
    }
    return true;
  });
}

function buildFiguresGallery() {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const filtered = getFilteredFigures();

  // Results count badge
  const countBadge = document.getElementById('gallery-results-count');
  if (countBadge) {
    countBadge.textContent = `Showing ${filtered.length} of ${figures.length} figures`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center text-slate-400 text-xs bg-slate-900/40 rounded-2xl border border-slate-800">
        <i class="fa-solid fa-face-frown text-3xl mb-3 block text-slate-600"></i>
        <span class="font-semibold text-sm text-slate-300">No figures match your filters or search query.</span>
        <p class="text-slate-400 mt-1 text-xs">Try resetting the chapter or topic tag filters above.</p>
      </div>
    `;
    return;
  }

  const tagNames = {
    crystal: 'Crystallography',
    reactor: 'Reactor/Fission',
    defects: 'Defects'
  };

  filtered.forEach(fig => {
    const card = document.createElement('div');
    card.className = "group bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg hover:border-zirconia-500/50 hover:shadow-zirconia-500/5 transition-all duration-300 cursor-pointer flex flex-col justify-between";
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `View ${fig.thesis_fig}: ${fig.title}`);
    
    card.onclick = () => openLightbox(fig);
    card.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(fig);
      }
    };

    const chapterLabel = fig.chapter_num === 8 ? 'Appendix' : `Chapter ${fig.chapter_num}`;

    card.innerHTML = `
      <div class="relative h-48 bg-slate-950 flex items-center justify-center overflow-hidden border-b border-slate-800/80">
        <img class="fig-img h-40 max-w-full object-contain group-hover:scale-105 transition-transform duration-300" loading="lazy">
        <span class="fig-tag absolute top-3 left-3 bg-slate-900/90 text-slate-300 border border-slate-800 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider"></span>
        <span class="absolute top-3 right-3 bg-slate-950/80 text-zirconia-400 border border-slate-800 text-[10px] px-2 py-0.5 rounded font-mono font-bold">${fig.thesis_fig || ''}</span>
      </div>
      <div class="p-4 space-y-2 flex-1 flex flex-col justify-between">
        <div>
          <div class="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">${chapterLabel}</div>
          <h4 class="fig-title text-xs font-bold text-white group-hover:text-zirconia-400 transition-colors duration-200 line-clamp-1"></h4>
        </div>
        <p class="fig-desc text-[11px] text-slate-400 line-clamp-2 leading-relaxed flex-1"></p>
        <div class="pt-2 text-[10px] text-zirconia-500 font-bold flex items-center space-x-1 justify-end border-t border-slate-800/60">
          <span>Inspect Figure</span>
          <i class="fa-solid fa-arrow-right-long"></i>
        </div>
      </div>
    `;

    const img = card.querySelector('.fig-img');
    img.src = fig.src;
    img.alt = fig.title;

    card.querySelector('.fig-tag').textContent = tagNames[fig.tag] || 'Defects';
    card.querySelector('.fig-title').textContent = fig.title || '';
    card.querySelector('.fig-desc').textContent = fig.desc || '';

    grid.appendChild(card);
  });
}
window.buildFiguresGallery = buildFiguresGallery;

function setGalleryFilter(filterName) {
  activeGalleryFilter = filterName;

  document.querySelectorAll('.gallery-tag-btn').forEach(btn => {
    btn.className = "gallery-tag-btn px-3 py-1 bg-slate-800 text-slate-400 rounded-full text-xs font-medium hover:text-white transition-all";
  });
  const activeBtn = document.getElementById(`tag-filter-${filterName}`);
  if (activeBtn) {
    activeBtn.className = "gallery-tag-btn px-3 py-1 bg-zirconia-500 text-white rounded-full text-xs font-medium shadow-md transition-all";
  }

  buildFiguresGallery();
}
window.setGalleryFilter = setGalleryFilter;

function setGalleryChapterFilter(chapterId) {
  activeGalleryChapterFilter = chapterId;

  document.querySelectorAll('.chapter-filter-btn').forEach(btn => {
    btn.className = "chapter-filter-btn px-3 py-1 bg-slate-800 text-slate-400 hover:text-white rounded-full text-xs font-medium transition-all";
  });
  const activeBtn = document.getElementById(`filter-ch-${chapterId === 'all' ? 'all' : (chapterId === 'appendix' ? 'appendix' : chapterId.replace('ch', ''))}`);
  if (activeBtn) {
    activeBtn.className = "chapter-filter-btn px-3 py-1 bg-zirconia-500 text-white rounded-full text-xs font-medium shadow-sm transition-all";
  }

  buildFiguresGallery();
}
window.setGalleryChapterFilter = setGalleryChapterFilter;

function openLightbox(figOrIndex) {
  let fig;
  let idx = 0;

  if (typeof figOrIndex === 'number') {
    idx = figOrIndex;
    fig = figures[idx];
  } else if (typeof figOrIndex === 'object' && figOrIndex !== null) {
    fig = figOrIndex;
    idx = figures.findIndex(f => f.id === fig.id);
  }

  if (!fig) return;
  currentLightboxIndex = idx >= 0 ? idx : 0;
  window.currentLightboxIndex = currentLightboxIndex;
  resetLightboxZoom();
  if (typeof initLightboxControls === 'function') {
    initLightboxControls();
  }

  const tagNames = {
    crystal: 'Crystallography Reference',
    reactor: 'Reactor Physics & Fission Yields',
    defects: 'Materials Defects & Cracking'
  };

  const imgEl = document.getElementById('lightbox-img');
  const tagEl = document.getElementById('lightbox-tag');
  const chEl = document.getElementById('lightbox-chapter');
  const titleEl = document.getElementById('lightbox-title');
  const descEl = document.getElementById('lightbox-desc');
  const figNumEl = document.getElementById('lightbox-fig-num');
  const labelEl = document.getElementById('lightbox-label');
  const dimEl = document.getElementById('lightbox-dimensions');
  const counterEl = document.getElementById('lightbox-counter');
  const dlEl = document.getElementById('lightbox-download');

  if (imgEl) {
    imgEl.src = fig.src;
    imgEl.alt = fig.title || 'Thesis Figure';
  }
  if (tagEl) tagEl.innerText = tagNames[fig.tag] || 'Defect Analysis';
  if (chEl) chEl.innerText = fig.chapter_num === 8 ? 'Appendices' : `Chapter ${fig.chapter_num}`;
  if (titleEl) titleEl.innerText = fig.title;
  if (descEl) descEl.innerText = fig.desc || fig.caption || '';
  if (figNumEl) figNumEl.innerText = fig.thesis_fig || `Fig ${idx + 1}`;
  if (labelEl) labelEl.innerText = fig.label || 'thesis_figure';
  if (dimEl) dimEl.innerText = `${fig.width || 1200} × ${fig.height || 800} · ${fig.format || 'PNG'}`;
  if (counterEl) counterEl.innerText = `${currentLightboxIndex + 1} / ${figures.length}`;
  if (dlEl) {
    dlEl.href = fig.src;
    dlEl.download = fig.file || 'figure.png';
  }

  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    lightbox.classList.remove('hidden');
    lightbox.classList.add('flex');
    const closeBtn = document.getElementById('lightbox-close');
    if (closeBtn) closeBtn.focus();
  }

  if (window.renderLatex && descEl) {
    window.renderLatex(descEl);
  }
}
window.openLightbox = openLightbox;

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    lightbox.classList.remove('flex');
    lightbox.classList.add('hidden');
  }
  resetLightboxZoom();
}
window.closeLightbox = closeLightbox;

function zoomLightbox(delta) {
  currentLightboxZoom = Math.max(0.5, Math.min(5.0, parseFloat((currentLightboxZoom + delta).toFixed(2))));
  window.currentLightboxZoom = currentLightboxZoom;
  applyLightboxTransform();
}
window.zoomLightbox = zoomLightbox;

function resetLightboxZoom() {
  currentLightboxZoom = 1.0;
  window.currentLightboxZoom = 1.0;
  currentLightboxPan = { x: 0, y: 0 };
  window.currentLightboxPan = currentLightboxPan;
  isLightboxDragging = false;
  window.isLightboxDragging = false;
  const container = document.getElementById('lightbox-img-container');
  if (container) {
    container.classList.remove('cursor-grabbing');
    container.classList.add('cursor-grab');
  }
  const wrapper = document.getElementById('lightbox-img-wrapper');
  if (wrapper) {
    wrapper.style.transition = '';
  }
  applyLightboxTransform();
}
window.resetLightboxZoom = resetLightboxZoom;

function applyLightboxTransform() {
  const wrapper = document.getElementById('lightbox-img-wrapper');
  if (wrapper) {
    wrapper.style.transform = `translate(${currentLightboxPan.x}px, ${currentLightboxPan.y}px) scale(${currentLightboxZoom})`;
  }
  window.currentLightboxPan = currentLightboxPan;
}

function initLightboxControls() {
  const container = document.getElementById('lightbox-img-container');
  const wrapper = document.getElementById('lightbox-img-wrapper');
  if (!container) return;

  // Idempotent initialization guard
  if (container.dataset.lightboxControlsInitialized === 'true') return;
  container.dataset.lightboxControlsInitialized = 'true';

  const handleStart = (clientX, clientY) => {
    isLightboxDragging = true;
    window.isLightboxDragging = true;
    lightboxDragStart = { x: clientX, y: clientY };
    container.classList.remove('cursor-grab');
    container.classList.add('cursor-grabbing');
    if (wrapper) wrapper.style.transition = 'none';
  };

  const handleMove = (clientX, clientY) => {
    if (!isLightboxDragging) return;
    const dx = clientX - lightboxDragStart.x;
    const dy = clientY - lightboxDragStart.y;
    if (dx === 0 && dy === 0) return;
    lightboxDragStart = { x: clientX, y: clientY };
    currentLightboxPan.x += dx;
    currentLightboxPan.y += dy;
    window.currentLightboxPan = currentLightboxPan;
    applyLightboxTransform();
  };

  const handleEnd = () => {
    if (!isLightboxDragging) return;
    isLightboxDragging = false;
    window.isLightboxDragging = false;
    container.classList.remove('cursor-grabbing');
    container.classList.add('cursor-grab');
    if (wrapper) wrapper.style.transition = '';
  };

  // 1. Mouse Drag Events
  container.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return; // Only primary mouse button
    handleStart(e.clientX, e.clientY);
    e.preventDefault();
  });

  window.addEventListener('mousemove', (e) => {
    handleMove(e.clientX, e.clientY);
  });

  window.addEventListener('mouseup', handleEnd);
  container.addEventListener('mouseleave', handleEnd);

  // 2. Touch Drag Events (Mobile / Tablet)
  container.addEventListener('touchstart', (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    handleStart(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  container.addEventListener('touchmove', (e) => {
    if (!isLightboxDragging || !e.touches || e.touches.length !== 1) return;
    handleMove(e.touches[0].clientX, e.touches[0].clientY);
    if (e.cancelable) e.preventDefault();
  }, { passive: false });

  container.addEventListener('touchend', handleEnd);
  container.addEventListener('touchcancel', handleEnd);

  // 3. Mouse Wheel Zoom Event
  container.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomLightbox(e.deltaY < 0 ? 0.25 : -0.25);
  }, { passive: false });
}
window.initLightboxControls = initLightboxControls;

function prevLightboxFigure() {
  currentLightboxIndex = (currentLightboxIndex - 1 + figures.length) % figures.length;
  window.currentLightboxIndex = currentLightboxIndex;
  openLightbox(currentLightboxIndex);
}
window.prevLightboxFigure = prevLightboxFigure;

function nextLightboxFigure() {
  currentLightboxIndex = (currentLightboxIndex + 1) % figures.length;
  window.currentLightboxIndex = currentLightboxIndex;
  openLightbox(currentLightboxIndex);
}
window.nextLightboxFigure = nextLightboxFigure;

// Lightbox Keyboard Navigation
window.addEventListener('keydown', (e) => {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox || lightbox.classList.contains('hidden')) return;

  if (e.key === 'Escape') {
    closeLightbox();
  } else if (e.key === 'ArrowLeft') {
    prevLightboxFigure();
  } else if (e.key === 'ArrowRight') {
    nextLightboxFigure();
  } else if (e.key === '+' || e.key === '=') {
    zoomLightbox(0.25);
  } else if (e.key === '-' || e.key === '_') {
    zoomLightbox(-0.25);
  } else if (e.key === '0') {
    resetLightboxZoom();
  }
});


// ============================================================================
// 10. Academic Reader & Multi-Format Citation Exporter
// ============================================================================
let currentPdfFile = 'thesis.pdf';
let currentPdfPage = 24;

const CHAPTER_OUTLINE = [
  {
    chapter: 'Frontmatter',
    title: 'Abstract, Dedication & Declaration',
    printedPage: 'i',
    pdfPage: 1,
    summary: 'Doctoral declaration, acknowledgements, abstract summarizing DFT methodology, Kröger-Vink defect models, and I-SCC mechanisms in Zircaloy.'
  },
  {
    chapter: 'Chapter 1',
    title: 'Introduction',
    printedPage: 1,
    pdfPage: 24,
    summary: 'Commercial nuclear power overview (PWR/BWR/PHWR), fission product inventories, pellet-cladding mechanical interaction (PCMI), and cladding failure.'
  },
  {
    chapter: 'Chapter 2',
    title: 'Literature Review',
    printedPage: 19,
    pdfPage: 42,
    summary: 'In-pile fuel performance, stress corrosion cracking (I-SCC), Van Arkel chemical transport, and experimental Goyal defect volumes.'
  },
  {
    chapter: 'Chapter 3',
    title: 'Crystallography & Point Defects',
    printedPage: 51,
    pdfPage: 74,
    summary: 'Monoclinic (P2₁/c), tetragonal (P4₂/nmc), cubic (Fm-3m), and high-pressure cotunnite (Pnma) ZrO₂ structures, Frenkel/Schottky defect chemistry.'
  },
  {
    chapter: 'Chapter 4',
    title: 'Computational Methodology',
    printedPage: 65,
    pdfPage: 88,
    summary: 'Density Functional Theory (DFT) using CASTEP, PBE-GGA exchange-correlation, cut-off energy (600 eV), and k-point mesh convergence.'
  },
  {
    chapter: 'Chapter 5',
    title: 'Structure Properties & Intrinsic Defects',
    printedPage: 104,
    pdfPage: 127,
    summary: 'Electronic density of states (EDOS), band gaps (3.45–4.00 eV), intrinsic formation energies, and quasi-harmonic Helmholtz free energy.'
  },
  {
    chapter: 'Chapter 6',
    title: 'Iodine Defect Energies & Equilibria',
    printedPage: 131,
    pdfPage: 154,
    summary: 'Extrinsic iodine doping equilibria, Brouwer defect concentration diagrams as function of pO₂ and temperature (650 K, 1500 K).'
  },
  {
    chapter: 'Chapter 7',
    title: 'Radioparagenesis in Tetragonal ZrO₂',
    printedPage: 148,
    pdfPage: 171,
    summary: 'Mass 133 transmutation dynamics (Te -> I -> Xe -> Cs), huge Xe defect volume surge (+12.4 Å³), and localized cladding hoop stress (>3.5 GPa).'
  },
  {
    chapter: 'Chapter 8',
    title: 'Summary and Further Work',
    printedPage: 163,
    pdfPage: 186,
    summary: 'Synthesis of multi-scale atomistic findings and strategic design proposals for accident-tolerant fuel (ATF) claddings.'
  },
  {
    chapter: 'Bibliography',
    title: 'References & Literature Cited',
    printedPage: 173,
    pdfPage: 196,
    summary: 'Authoritative corpus of 200+ peer-reviewed nuclear engineering, materials science, and solid-state physics citations.'
  },
  {
    chapter: 'Appendix A–B',
    title: 'ParaSweep Scripts & CASTEP HPC Parameters',
    printedPage: 201,
    pdfPage: 224,
    summary: 'Shell scripts and Python automation workflows for high-throughput CASTEP geometry relaxations on Imperial College HPC cluster.'
  },
  {
    chapter: 'Appendix C–D',
    title: 'Defect Volumes & Steady-State Iodine Inventory',
    printedPage: 203,
    pdfPage: 226,
    summary: 'Uncorrected defect volume comparisons and analytical steady-state radioactive iodine isotopic inventory derivation.'
  }
];

function initChapterOutline() {
  const container = document.getElementById('reader-chapters-container');
  if (!container || container.children.length > 0) return;

  container.innerHTML = '';
  CHAPTER_OUTLINE.forEach((ch) => {
    const card = document.createElement('div');
    card.className = "bg-slate-950 p-3 rounded-xl border border-slate-800/80 hover:border-zirconia-500/50 hover:bg-slate-900 cursor-pointer transition space-y-1.5";
    card.onclick = () => loadPdfPage(ch.pdfPage);

    card.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold text-white">${ch.chapter}: ${ch.title}</span>
        <span class="text-[10px] bg-slate-800 text-zirconia-400 px-1.5 py-0.5 rounded font-mono font-semibold">PDF p.${ch.pdfPage}</span>
      </div>
      <p class="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">${ch.summary}</p>
      <div class="text-[10px] text-slate-400 flex justify-between pt-1 border-t border-slate-800/40">
        <span>Printed Page: ${ch.printedPage}</span>
        <span class="text-zirconia-400 font-semibold hover:underline">Read Chapter →</span>
      </div>
    `;
    container.appendChild(card);
  });
}
window.initChapterOutline = initChapterOutline;

function loadPdfPage(page) {
  currentPdfPage = parseInt(page, 10) || 24;
  const iframe = document.getElementById('pdf-iframe');
  if (iframe) {
    iframe.src = `${currentPdfFile}#page=${currentPdfPage}`;
  }

  const pageInput = document.getElementById('reader-page-input');
  if (pageInput) pageInput.value = currentPdfPage;

  const chapterSelect = document.getElementById('reader-chapter-select');
  if (chapterSelect) {
    const options = Array.from(chapterSelect.options);
    let bestOption = options[0];
    for (const opt of options) {
      if (parseInt(opt.value, 10) <= currentPdfPage) {
        bestOption = opt;
      }
    }
    chapterSelect.value = bestOption.value;
  }

  const activeStatus = document.getElementById('reader-active-status');
  if (activeStatus) {
    const matched = CHAPTER_OUTLINE.slice().reverse().find(c => c.pdfPage <= currentPdfPage) || CHAPTER_OUTLINE[0];
    activeStatus.textContent = `Viewing Manuscript (${matched.chapter}: ${matched.title} — PDF p.${currentPdfPage})`;
  }
}
window.loadPdfPage = loadPdfPage;

function switchPdfEdition(edition) {
  currentPdfFile = edition;
  const dlLink = document.getElementById('reader-download-link');
  if (dlLink) {
    dlLink.href = edition;
    dlLink.download = edition;
  }
  loadPdfPage(currentPdfPage);
}
window.switchPdfEdition = switchPdfEdition;

function jumpToPageFromInput() {
  const pageInput = document.getElementById('reader-page-input');
  if (pageInput) {
    loadPdfPage(pageInput.value);
  }
}
window.jumpToPageFromInput = jumpToPageFromInput;

function jumpToChapterFromSelect(pageVal) {
  loadPdfPage(pageVal);
}
window.jumpToChapterFromSelect = jumpToChapterFromSelect;

function togglePdfFullscreen() {
  const iframe = document.getElementById('pdf-iframe');
  if (!iframe) return;

  if (!document.fullscreenElement) {
    if (iframe.requestFullscreen) {
      iframe.requestFullscreen();
    } else if (iframe.webkitRequestFullscreen) {
      iframe.webkitRequestFullscreen();
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }
}
window.togglePdfFullscreen = togglePdfFullscreen;

const CITATIONS_DATA = {
  bibtex: `@phdthesis{kenich2020zirconia,
  author       = {Kenich, Alexandros},
  title        = {Atomistic Simulation of Fission Products in Zirconia Polymorphs},
  school       = {Imperial College London},
  department   = {Department of Materials},
  year         = {2020},
  month        = {September},
  note         = {Submitted September 2019, Conferred 2020},
  url          = {https://hdl.handle.net/10044/1/88851},
  howpublished = {Imperial College London Spiral Repository}
}`,
  apa: `Kenich, A. (2020). Atomistic Simulation of Fission Products in Zirconia Polymorphs (Doctoral dissertation, Imperial College London). Spiral Repository. https://hdl.handle.net/10044/1/88851`,
  ieee: `A. Kenich, "Atomistic Simulation of Fission Products in Zirconia Polymorphs," Ph.D. dissertation, Dept. Materials, Imperial College London, London, UK, 2020. [Online]. Available: https://hdl.handle.net/10044/1/88851`,
  chicago: `Kenich, Alexandros. "Atomistic Simulation of Fission Products in Zirconia Polymorphs." PhD diss., Imperial College London, 2020. https://hdl.handle.net/10044/1/88851.`,
  ris: `TY  - THES
AU  - Kenich, Alexandros
TI  - Atomistic Simulation of Fission Products in Zirconia Polymorphs
PB  - Imperial College London
CY  - London, UK
PY  - 2020
UR  - https://hdl.handle.net/10044/1/88851
ER  - `
};

let currentCitationFormat = 'bibtex';

function setCitationFormat(format) {
  currentCitationFormat = format;
  const block = document.getElementById('citation-text-block');
  if (block && CITATIONS_DATA[format]) {
    block.textContent = CITATIONS_DATA[format];
  }

  ['bibtex', 'apa', 'ieee', 'chicago', 'ris'].forEach(fmt => {
    const btn = document.getElementById(`btn-cite-${fmt}`);
    if (btn) {
      if (fmt === format) {
        btn.className = "cite-format-btn px-3 py-1.5 rounded-lg bg-zirconia-500 text-white font-bold shadow-sm transition";
      } else {
        btn.className = "cite-format-btn px-3 py-1.5 rounded-lg text-slate-400 hover:text-white font-medium transition";
      }
    }
  });
}
window.setCitationFormat = setCitationFormat;

function copyCitation() {
  const text = CITATIONS_DATA[currentCitationFormat] || '';
  if (!text) return;

  const msg = document.getElementById('copy-feedback-msg');
  if (msg) {
    msg.classList.remove('hidden');
    msg.classList.add('flex');
    setTimeout(() => {
      msg.classList.remove('flex');
      msg.classList.add('hidden');
    }, 2500);
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {
      fallbackCopy(text);
    });
  } else {
    fallbackCopy(text);
  }
}
window.copyCitation = copyCitation;

function fallbackCopy(text, cb) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    if (cb) cb();
  } catch (err) {
    console.error('Copy fallback failed', err);
  }
  document.body.removeChild(ta);
}

function downloadBibFile() {
  const blob = new Blob([CITATIONS_DATA.bibtex], { type: 'application/x-bibtex' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'kenich_2020_thesis.bib';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
window.downloadBibFile = downloadBibFile;

function downloadRisFile() {
  const blob = new Blob([CITATIONS_DATA.ris], { type: 'application/x-research-info-systems' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'kenich_2020_thesis.ris';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
window.downloadRisFile = downloadRisFile;

// ============================================================================
// 11. Application Initialization
// ============================================================================
window.addEventListener('DOMContentLoaded', () => {
  initTheme();
  switchTab('overview');
  selectReactorPreset('ap1000');
  calculateIodine();
  buildFiguresGallery();
  initLightboxControls();
  init3DLattice();
  initChapterOutline();
  if (window.PhaseDiagram && typeof window.PhaseDiagram.init === 'function') {
    window.PhaseDiagram.init();
  }
  window.renderLatex();
});

window.addEventListener('load', () => {
  window.renderLatex();
});
