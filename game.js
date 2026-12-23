// 同一份规则供双击打开的网页和可选的本地服务使用。
const Game = (() => {
  const dayMs = 86400000;
  const today = (date = new Date()) =>
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / dayMs;
  const week = day => Math.floor((day + 3) / 7); // 以周一为周首
  const titles = ['新手岛民', '见习旅人', '活力探索者', '进阶冒险家', '资深领航员', '闪耀开拓者', '传奇岛主'];
  function level(exp) {
    let lv = 1, cost = 100, progress = exp;
    while (progress >= cost) {
      progress -= cost;
      lv++;
      cost += 50;
    }
    return { lv, title: titles[Math.min(lv, titles.length) - 1], progress, cost, left: cost - progress };
  }

  const tasks = [
    { id:'learn', art:'book', name:'完成今日微课', desc:'学习一节课程，答对随堂小测', xp:50, cycle:'每日', action:'去学习' },
    { id:'thanks', art:'letter', name:'送出一张感谢卡', desc:'向一位帮助过你的同事表达感谢', xp:30, cycle:'每日', action:'写卡片' },
    { id:'ai', art:'robot', name:'提名 AI 先行者', desc:'推荐一位用 AI 提升工作效率的伙伴', xp:80, cycle:'每周', action:'去提名' },
    { id:'review', art:'target', name:'回顾本周工作目标', desc:'核对目标进度，记录一条改进计划', xp:30, cycle:'每周', action:'去回顾' },
  ];
  const courses = [
    {
      title:'团队协作中的有效反馈',
      note:'反馈时先描述看得见的行为，再说明影响，最后提出可执行的建议。具体的反馈更容易帮助同事改进。',
      question:'哪一句反馈更有助于改进周报？',
      options:['你要写得再认真一点。','周报缺少进度，排期时很难判断。下次能加上预计完成日期吗？','大家都觉得这份周报可以再优化。'],
      correct:1, hint:'找一找哪句话同时说明了问题、影响和行动建议。'
    },
    {
      title:'让 AI 帮你整理会议纪要',
      note:'整理会议纪要时，可以指定输出字段，并让 AI 将无法确定的信息标为“待确认”。发布前，记得对照原文逐条核实。',
      question:'原文没有提到交付时间，该如何处理？',
      options:['标为待确认，向负责人核实。','根据之前的项目推算日期直接发出。','把任务移出纪要。'],
      correct:0, hint:'没有依据的信息需要和相关人员核实。'
    },
    {
      title:'把目标写得更清楚',
      note:'为目标设定衡量指标和截止日期，团队才能在复盘时对照实际结果。比如“本周五前完成 5 次用户访谈”。',
      question:'以下哪个目标便于在周会上验收？',
      options:['尽快完善新员工指引。','继续提升培训效果。','周五前完成 3 节培训课程的录制。'],
      correct:2, hint:'选择同时提供数量和截止日期的目标。'
    }
  ];
  const colleagues = ['陈曦', '周子航', '许若晴'];
  const projects = ['整理会议纪要', '归类用户反馈', '自动生成测试用例'];
  const badges = [
    {id:'sprout', name:'初登小岛', art:'sprout', color:'green', rule:'首次登上成长岛'},
    {id:'study', name:'好学之星', art:'book', color:'blue', rule:'完成 1 次微课小测'},
    {id:'heart', name:'暖心伙伴', art:'heart', color:'pink', rule:'送出 1 张同事感谢卡'},
    {id:'flame', name:'持之以恒', art:'flame', color:'gold', rule:'连续签到 3 天'},
    {id:'star', name:'乘风破浪', art:'star', color:'blue', rule:'成长等级达到 Lv.4'},
    {id:'robot', name:'慧眼识才', art:'robot', color:'violet', rule:'完成 1 次 AI 先行者提名'},
    {id:'target', name:'全力以赴', art:'target', color:'pink', rule:'同时达成当前的 4 项任务'},
    {id:'chest', name:'宝藏猎人', art:'chest', color:'gold', rule:'连续签到 7 天，开启宝箱'},
  ];
  function create(now = today()) {
    return {
      start: now, offset: 0, read: 0,
      events: [
        {day:now-3, id:'start', name:'登岛时的累计经验', xp:270, badges:['sprout']},
        {day:now-3, id:'sign', name:'每日签到', xp:10, badges:[]},
        {day:now-3, id:'learn', name:tasks[0].name, xp:50, badges:['study']},
        {day:now-2, id:'sign', name:'每日签到', xp:10, badges:[]},
        {day:now-2, id:'thanks', name:tasks[1].name, xp:30, badges:['heart']},
        {day:now-1, id:'sign', name:'每日签到', xp:10, badges:['flame']},
        {day:now, id:'review', name:tasks[3].name, xp:30, badges:[], detail:'下周一提前同步里程碑和交付时间。'}
      ]
    };
  }
  function view(state, now = today()) {
    const {events, offset, start} = state;
    const day = now + offset;
    const experience = events.reduce((n, event) => n + event.xp, 0);
    const earned = events.flatMap(event => event.badges);
    const done = tasks.filter(task => events.some(e => e.id === task.id &&
      (task.cycle === '每日' ? e.day === day : week(e.day) === week(day)))).map(t => t.id);
    const signs = new Set(events.filter(e => e.id === 'sign').map(e => e.day));
    const signed = signs.has(day);
    let streak = 0;
    while (signs.has(day - streak - (signed ? 0 : 1))) streak++;
    const position = signed ? (streak - 1) % 7 + 1 : streak % 7;
    const course = courses[((day - start) % courses.length + courses.length) % courses.length];
    return { day, course, experience, ...level(experience), earned, done, signed, streak, position,
      signXP: !signed && position === 6 ? 90 : 10 };
  }

  function validate(id, payload, course) {
    const note = typeof payload.text === 'string' ? payload.text.trim() : '';
    const who = payload.who;
    if (['thanks','ai'].includes(id) && !colleagues.includes(who)) throw Error('请选择一位同事。');
    if (id === 'learn') {
      if (payload.answer !== course.correct) throw Error(course.hint);
      return course.title;
    }
    if (id === 'ai' && !projects.includes(payload.project)) throw Error('请选择一个 AI 应用场景。');
    if (['thanks','ai','review'].includes(id) && (note.length < 4 || note.length > 120))
      throw Error('请填写 4 至 120 个字的具体内容。');
    if (id === 'ai') return `${who} · ${payload.project} · ${note}`;
    if (id === 'thanks') return `致${who} · ${note}`;
    return note;
  }

  // 返回新存档，验证失败时保留旧存档。经验只能来自任务配置。
  function apply(state, action, now = today()) {
    const {id, payload = {}} = action;
    const before = view(state, now);
    if (id === 'reset') return create(now);
    if (id === 'next') return {...state, offset:state.offset + 1};
    if (id === 'read') return {...state, read:state.events.length};
    if (action.day !== before.day) throw Error('日期已更新，请重新打开任务。');
    const isSign = id === 'sign';
    const task = tasks.find(t => t.id === id);
    if (!task && !isSign) throw Error('找不到这项任务。');
    if (isSign ? before.signed : before.done.includes(id)) throw Error('已经领取过这份奖励了。');
    const event = {
      id, day:before.day, xp:isSign ? before.signXP : task.xp,
      name:isSign ? (before.signXP > 10 ? '签到并开启七日宝箱' : '每日签到') : task.name,
      detail:validate(id, payload, before.course), badges:[]
    };
    const after = {...state, events:[...state.events, event]};
    const stats = view(after, now);
    const unlocked = {
      study:id === 'learn', heart:id === 'thanks', flame:stats.streak >= 3, star:stats.lv >= 4,
      robot:id === 'ai', target:stats.done.length === tasks.length, chest:stats.streak >= 7
    };
    event.badges = badges.filter(b => unlocked[b.id] && !before.earned.includes(b.id)).map(b => b.id);
    if (stats.lv > before.lv) event.level = stats.lv;
    return after;
  }
  return { tasks, badges, colleagues, projects, today, level, create, view, apply };
})();
if (typeof module !== 'undefined') module.exports = Game;
